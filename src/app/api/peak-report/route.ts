import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit, clientIp } from "@/lib/server/rate-limit";
import { getNotifyEmails, getPeakSheetConfig, getPeakWebhookUrl } from "@/lib/server/env";
import { emailTeam, emailSubmitter } from "@/lib/server/leads";
import { peakReportAckHtml, peakReportAckText } from "@/lib/server/email-templates";
import { recordServerLead } from "@/lib/server/beacon-lead";
import { postLeadToWebhook } from "@/lib/server/webhook";
import type { MailAttachment } from "@/lib/server/email";
import { PEAK } from "@/lib/peak-config";
import { BFCM } from "@/lib/bfcm-config";
import type { ReportDelivery } from "@/components/peak/peak-types";
import { RATE_CHECKER_URL, SITE_URL } from "@/lib/site-config";

/**
 * POST /api/peak-report — the lead gate for the gated reports: Peak (/peak)
 * and BFCM (/bfcm). `context.report` picks a REPORTS entry; absent = Peak.
 *
 * Flow: rate limit → validate → honeypot → Make webhook (Zoho CRM) → team
 * notification + report email, degrading gracefully at every step. The visitor
 * ALWAYS gets the report even if the webhook and email both fail (the response
 * carries `reportUrl`; for an email-only report, only when the email failed), and the lead is never lost: a failed webhook still
 * emails the team.
 *
 * CRM is handled entirely by the Make scenario behind PEAK_LEAD_WEBHOOK_URL,
 * so the route does not write to Zoho directly and never double-creates a Lead.
 */

export const runtime = "nodejs";

const REPORTS = {
  peak: {
    name: "Peak",
    edition: PEAK.edition,
    /** Edition as sent to the CRM, sheet and team email. */
    editionLabel: PEAK.edition as string,
    reportPath: PEAK.reportPath,
    page: "/peak",
    leadSource: "Peak Report",
    form: "peak_report",
    /** Emailed only, like BFCM. */
    delivery: "email" as ReportDelivery,
    quoteUrl: `${RATE_CHECKER_URL}?utm_source=peak_report&utm_medium=email&utm_campaign=peak_2026&utm_content=get_quote`,
    summary: "It covers last peak week by week, with what each spike means for your courier plan.",
  },
  // Shares Peak's CRM scenario and sheet, so the edition label names the report.
  bfcm: {
    name: "BFCM",
    edition: BFCM.edition,
    editionLabel: `BFCM ${BFCM.edition}`,
    reportPath: BFCM.reportPath,
    page: "/bfcm",
    leadSource: "BFCM Report",
    form: "bfcm_report",
    /** Emailed only, so the lead needs a real inbox. The response carries the
     *  PDF link only when the email could not be sent. */
    delivery: "email" as ReportDelivery,
    /** Get Quote button in the report email: the rate checker, tagged so its
     *  leads trace back to this report. */
    quoteUrl: `${RATE_CHECKER_URL}?utm_source=bfcm_report&utm_medium=email&utm_campaign=bfcm_2026&utm_content=get_quote`,
    summary:
      "It covers what UK shippers did differently over Black Friday and Cyber Monday, with four moves to make before next peak.",
  },
} as const;

type ReportConfig = (typeof REPORTS)[keyof typeof REPORTS];

const short = (max: number) => z.string().trim().max(max);
const optShort = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

const peakSchema = z.object({
  firstName: short(80).min(1),
  lastName: short(80).min(1),
  email: z.string().trim().email().max(160),
  company: short(160).min(1),
  companyWebsite: short(200).min(1),
  // Required in the form; optional here so a page loaded before this field
  // shipped can still submit.
  postcode: optShort(16),
  weeklyVolume: z.string().trim().regex(/^\d{1,9}$/, "weeklyVolume must be a number"),
  marketingOptIn: z.boolean().optional(),
  // Honeypot — must stay empty.
  website: z.string().max(0).optional(),
  context: z
    .object({
      report: z.enum(["peak", "bfcm"]),
      reportEdition: optShort(16),
      curveTab: optShort(24),
      trigger: optShort(32),
      cardId: optShort(40),
      pagePath: optShort(120),
      utmSource: optShort(120),
      utmMedium: optShort(120),
      utmCampaign: optShort(160),
      utmContent: optShort(160),
    })
    .partial()
    .optional(),
});

/**
 * Load the report PDF as an email attachment — best-effort. Fetched from the
 * same deployment's public path so it works on preview and prod alike; any
 * failure (or an oversized file) just falls back to the download link in the
 * email body, so it never blocks delivery.
 */
async function loadReportAttachment(request: Request, report: ReportConfig): Promise<MailAttachment[]> {
  try {
    const proto = request.headers.get("x-forwarded-proto") || "https";
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const origin = host ? `${proto}://${host}` : SITE_URL;
    const res = await fetch(`${origin}${report.reportPath}`, { signal: AbortSignal.timeout(6_000) });
    if (!res.ok) return [];
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.byteLength === 0 || bytes.byteLength > 9_000_000) return [];
    return [
      {
        name: `ITD ${report.name} ${report.edition} Report.pdf`,
        contentType: "application/pdf",
        contentBase64: bytes.toString("base64"),
      },
    ];
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (rateLimit(ip, { windowMs: 60_000, max: 10, bucket: "peak-report" })) {
    return NextResponse.json(
      { error: "Too many requests — please try again shortly." },
      { status: 429 },
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = peakSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid submission", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const d = parsed.data;
  const ctx = d.context ?? {};

  // The PDF location is server config — the client never chooses the path.
  const report = REPORTS[ctx.report ?? "peak"];
  const reportUrl = `${SITE_URL}${report.reportPath}`;
  const edition = report.editionLabel;
  const title = `${report.name} ${report.edition}`;

  // Honeypot triggered — pretend success, do nothing.
  if (d.website && d.website.length > 0) {
    return NextResponse.json(
      report.delivery === "email" ? { success: true, emailed: true } : { success: true, reportUrl },
      { status: 201 },
    );
  }

  // Accepted: every path below answers success. Link it to the visit (best effort).
  recordServerLead(request, report.form, d.email);

  const optIn = d.marketingOptIn ? "Yes" : "No";
  const postcode = (d.postcode || "").toUpperCase();
  const submittedAt = new Date().toISOString();

  const description = [
    `${title} report download`,
    `Weekly parcel volume: ${d.weeklyVolume}`,
    `Company website: ${d.companyWebsite}`,
    postcode && `Postcode: ${postcode}`,
    `Marketing opt-in: ${optIn}`,
    ctx.curveTab && `Curve tab: ${ctx.curveTab}`,
    ctx.trigger && `Trigger: ${ctx.trigger}${ctx.cardId ? ` (${ctx.cardId})` : ""}`,
    ctx.utmSource && `UTM source: ${ctx.utmSource}`,
    ctx.utmMedium && `UTM medium: ${ctx.utmMedium}`,
    ctx.utmCampaign && `UTM campaign: ${ctx.utmCampaign}`,
    ctx.utmContent && `UTM content: ${ctx.utmContent}`,
    `Page: ${ctx.pagePath || report.page}`,
  ]
    .filter(Boolean)
    .join("\n");

  const notify = getNotifyEmails();
  const teamRows: Record<string, unknown> = {
    "First name": d.firstName,
    "Last name": d.lastName,
    Company: d.company,
    "Company website": d.companyWebsite,
    Email: d.email,
    Postcode: postcode,
    "Weekly parcel volume": d.weeklyVolume,
    "Marketing opt-in": optIn,
    "Report edition": edition,
    ...(report === REPORTS.peak ? { "Curve tab": ctx.curveTab } : {}),
    Trigger: ctx.trigger,
    Card: ctx.cardId,
    "UTM source": ctx.utmSource,
    "UTM medium": ctx.utmMedium,
    "UTM campaign": ctx.utmCampaign,
    "UTM content": ctx.utmContent,
    Submitted: submittedAt.replace("T", " ").slice(0, 16) + " UTC",
  };

  const notifyTeam = (extra?: { intro?: string; rows?: Record<string, unknown> }) =>
    emailTeam({
      to: notify.leads,
      cc: notify.leadsCc,
      replyTo: d.email,
      subject: `NEW ${report.name} report lead`,
      heading: `${d.company}: ${d.weeklyVolume} parcels/week`,
      intro: extra?.intro,
      rows: extra?.rows ?? teamRows,
      keepEmptyRows: true,
    });

  // The report itself — emailed to the visitor with the PDF attached (best
  // effort) and a download link in the body as the always-works fallback.
  const attachments = await loadReportAttachment(request, report);
  // Email-only reports go as an attachment with no link or button; the link
  // comes back only if the PDF could not be attached.
  const ackFields = {
    firstName: d.firstName,
    title,
    summary: report.summary,
    reportUrl,
    attachedOnly: report.delivery === "email" && attachments.length > 0,
    quoteUrl: report.quoteUrl,
  };
  const sendReport = () =>
    emailSubmitter({
      to: d.email,
      subject: `Your ${title} report from ITD Global`,
      html: peakReportAckHtml(ackFields),
      text: peakReportAckText(ackFields),
      replyTo: notify.leads,
      attachments,
    });

  // Google Sheet copy (optional, best-effort): one row per submission, started
  // alongside the CRM webhook so it adds no latency.
  const sheet = getPeakSheetConfig();
  const sheetDelivery = sheet
    ? postLeadToWebhook(
        {
          secret: sheet.secret,
          submittedAt,
          firstName: d.firstName,
          lastName: d.lastName,
          email: d.email,
          company: d.company,
          companyWebsite: d.companyWebsite,
          postcode,
          weeklyVolume: d.weeklyVolume,
          marketingOptIn: optIn,
          reportEdition: edition,
          trigger: ctx.trigger || "",
          utmSource: ctx.utmSource || "",
          utmMedium: ctx.utmMedium || "",
          utmCampaign: ctx.utmCampaign || "",
          utmContent: ctx.utmContent || "",
        },
        sheet.url,
      )
    : Promise.resolve(false);

  // CRM delivery: the Peak Make.com scenario (writes into Zoho). Flat keys for
  // its field mapping.
  const webhookDelivered = await postLeadToWebhook(
    {
      firstName: d.firstName,
      lastName: d.lastName,
      fullName: `${d.firstName} ${d.lastName}`,
      company: d.company,
      companyWebsite: d.companyWebsite,
      email: d.email,
      phone: "",
      postcode,
      weeklyVolume: d.weeklyVolume,
      // Ready-made text for Zoho's "Current Volume" field.
      currentVolume: `${d.weeklyVolume} parcels/wk. Basis: self-reported on the ${title} report form.`,
      reportEdition: edition,
      curveTab: ctx.curveTab || "",
      trigger: ctx.trigger || "",
      cardId: ctx.cardId || "",
      marketingOptIn: Boolean(d.marketingOptIn),
      utmSource: ctx.utmSource || "",
      utmMedium: ctx.utmMedium || "",
      utmCampaign: ctx.utmCampaign || "",
      utmContent: ctx.utmContent || "",
      description,
      leadSource: report.leadSource,
      page: report.page,
      submittedAt,
    },
    getPeakWebhookUrl(),
  );

  // Notify the team (so a dropped webhook never loses the lead) and email the
  // report. Both are best-effort; the visitor's download never depends on them.
  const [emailed, acknowledged, sheetDelivered] = await Promise.all([
    notifyTeam(
      webhookDelivered
        ? undefined
        : { intro: "Webhook delivery to the Peak CRM scenario failed — captured here as a fallback." },
    ),
    sendReport(),
    sheetDelivery,
  ]);

  return NextResponse.json(
    {
      success: true,
      // Email-only reports hand over the link only if the email failed, so the
      // visitor is never left with nothing.
      ...(report.delivery === "download" || !acknowledged ? { reportUrl } : {}),
      emailed: acknowledged,
      persisted: webhookDelivered,
      webhookDelivered,
      fallbackEmailed: emailed,
      acknowledged,
      sheetDelivered,
    },
    { status: 201 },
  );
}
