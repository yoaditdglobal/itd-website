"use client";

import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { FloatingLabelInput } from "@/components/ui/FloatingLabelInput";
import { Checkbox } from "@/components/ui/checkbox";
import { LEAD_EVENT, leadParams } from "@/lib/analytics";
import { isFreeMail, setUnlocked, unlockId } from "./peak-storage";
import type {
  CurveTabKey,
  PeakDialogCopy,
  PeakReportRequest,
  PeakReportResponse,
  PeakTrigger,
  PeakUtms,
  ReportDelivery,
  ReportId,
} from "./peak-types";

type Field = "firstName" | "lastName" | "email" | "company" | "companyWebsite" | "postcode" | "weeklyVolume";

export type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  companyWebsite: string;
  postcode: string;
  weeklyVolume: string;
  marketingOptIn: boolean;
  website: string; // honeypot
};

export type FormState = {
  values: FormValues;
  touched: Partial<Record<Field, boolean>>;
  status: "idle" | "submitting" | "success" | "error";
  reportUrl: string | null;
  /** False when the report email could not be sent; the team sends it by hand. */
  emailed: boolean;
  submitAttempt: number;
};

export function emptyValues(): FormState {
  return {
    values: {
      firstName: "",
      lastName: "",
      email: "",
      company: "",
      companyWebsite: "",
      postcode: "",
      weeklyVolume: "",
      marketingOptIn: false,
      website: "",
    },
    touched: {},
    status: "idle",
    reportUrl: null,
    emailed: true,
    submitAttempt: 0,
  };
}

const MESSAGES: Record<Field, string> = {
  firstName: "Enter your first name",
  lastName: "Enter your last name",
  email: "Enter a valid email address",
  company: "Enter your company",
  companyWebsite: "Enter your company website",
  postcode: "Enter your postcode",
  weeklyVolume: "Enter your parcels per week",
};

const LABELS: Record<Field, string> = {
  firstName: "First name",
  lastName: "Last name",
  email: "Work email",
  company: "Company",
  companyWebsite: "Company website",
  postcode: "Postcode",
  // Short enough to sit on one line in the half-width mobile field.
  weeklyVolume: "Parcels per week",
};

const FIELD_ORDER: Field[] = [
  "firstName",
  "lastName",
  "email",
  "company",
  "companyWebsite",
  "postcode",
  "weeklyVolume",
];

/** Lenient domain check — accepts acme.com, www.acme.com, https://acme.co.uk/x. */
function isLikelyDomain(s: string): boolean {
  const t = s.trim();
  return t.length >= 4 && /\.[a-z]{2,}/i.test(t);
}

function validate(v: FormValues): Partial<Record<Field, string>> {
  const e: Partial<Record<Field, string>> = {};
  if (!v.firstName.trim()) e.firstName = MESSAGES.firstName;
  if (!v.lastName.trim()) e.lastName = MESSAGES.lastName;
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = MESSAGES.email;
  if (!v.company.trim()) e.company = MESSAGES.company;
  if (!isLikelyDomain(v.companyWebsite)) e.companyWebsite = MESSAGES.companyWebsite;
  // Lenient on purpose: overseas visitors have postal codes in other formats.
  if (v.postcode.trim().length < 2) e.postcode = MESSAGES.postcode;
  if (!/\d/.test(v.weeklyVolume)) e.weeklyVolume = MESSAGES.weeklyVolume;
  return e;
}

type Props = {
  state: FormState;
  setState: Dispatch<SetStateAction<FormState>>;
  report: ReportId;
  delivery: ReportDelivery;
  edition: string;
  trigger: PeakTrigger;
  cardId?: string;
  curveTab: CurveTabKey;
  copy: PeakDialogCopy;
  getContext: () => { utms: PeakUtms; pagePath: string };
  onFirstInteraction: () => void;
  onSuccess: (reportUrl: string) => void;
  trackDownload: (opts: { unlockedFromStorage: boolean }) => void;
};

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

export default function PeakReportForm({
  state,
  setState,
  report,
  delivery,
  edition,
  trigger,
  cardId,
  curveTab,
  copy,
  getContext,
  onFirstInteraction,
  onSuccess,
  trackDownload,
}: Props) {
  const uid = useId();
  const fid = (f: Field | "optin" | "error") => `${uid}-${f}`;
  const successRef = useRef<HTMLAnchorElement>(null);
  const [serverError, setServerError] = useState(false);

  const { values, touched, status } = state;
  const errors = validate(values);
  // Soft validation, one thing at a time — never a wall of red:
  //  - leaving a field flags it only if something was typed (a bad email), so
  //    tabbing past an empty field doesn't nag;
  //  - a submit attempt flags just the first field that needs attention and
  //    moves focus there; from then on, fields the visitor leaves empty are
  //    flagged as they go.
  // An error clears the moment the value becomes valid.
  const firstInvalid = FIELD_ORDER.find((f) => errors[f]);
  const showError = (f: Field) => Boolean(errors[f]) && Boolean(touched[f]);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const set = <K extends keyof FormValues>(k: K, v: FormValues[K]) => {
    onFirstInteraction();
    setState((s) => ({ ...s, values: { ...s.values, [k]: v } }));
  };
  const touch = (f: Field) =>
    setState((s) =>
      s.values[f].trim() || s.submitAttempt > 0
        ? { ...s, touched: { ...s.touched, [f]: true } }
        : s,
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    setServerError(false);
    if (Object.keys(errors).length > 0) {
      // Flag only that first field: the red must not hop to the next empty
      // field while the visitor is still working down the form.
      setState((s) => ({
        ...s,
        submitAttempt: s.submitAttempt + 1,
        touched: firstInvalid ? { ...s.touched, [firstInvalid]: true } : s.touched,
      }));
      // Quietly take the user to the first field that needs attention instead of
      // raising an alarming error summary above the form.
      if (firstInvalid) {
        requestAnimationFrame(() => document.getElementById(fid(firstInvalid))?.focus());
      }
      return;
    }
    setState((s) => ({ ...s, status: "submitting" }));

    const { utms, pagePath } = getContext();
    const body: PeakReportRequest = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      companyWebsite: values.companyWebsite.trim(),
      postcode: values.postcode.trim(),
      weeklyVolume: values.weeklyVolume.trim(),
      marketingOptIn: values.marketingOptIn,
      website: values.website,
      context: {
        report,
        reportEdition: edition,
        curveTab: report === "peak" ? curveTab : undefined,
        trigger,
        cardId,
        pagePath,
        utmSource: utms.utm_source,
        utmMedium: utms.utm_medium,
        utmCampaign: utms.utm_campaign,
        utmContent: utms.utm_content,
      },
    };

    try {
      const res = await fetch("/api/peak-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as PeakReportResponse;
      const reportUrl = json.reportUrl ?? null;
      if (delivery === "download" && !reportUrl) throw new Error("No report URL");

      // Lead conversion — pushed to the GTM dataLayer so existing GTM tags
      // receive it, like the contact form.
      const w = window as DataLayerWindow;
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({
        event: LEAD_EVENT,
        form_name: `${report}_report`,
        ...leadParams(`${report}_report`, {
          weekly_volume: values.weeklyVolume,
          ...(report === "peak" ? { curve_tab: curveTab } : {}),
          trigger,
          report_edition: edition,
        }),
      });

      // Email-only reports stay gated on the page: the PDF goes to the inbox.
      if (delivery === "download" && reportUrl) {
        setUnlocked(unlockId(report, edition));
        onSuccess(reportUrl);
      }
      setState((s) => ({ ...s, status: "success", reportUrl, emailed: json.emailed !== false }));
    } catch {
      setServerError(true);
      setState((s) => ({ ...s, status: "error" }));
    }
  };

  if (status === "success" && !state.reportUrl) {
    // Email delivery: nothing to download here, the report is in the inbox.
    return (
      <div className="peak-form__success" role="status">
        <Link ref={successRef} href={`/contact?source=${report}`} className="peak-link peak-form__secondary">
          {copy.successSecondary}
        </Link>
      </div>
    );
  }

  if (status === "success" && state.reportUrl) {
    return (
      <div className="peak-form__success" role="status">
        <a
          ref={successRef}
          href={state.reportUrl}
          target="_blank"
          rel="noopener"
          className="peak-btn peak-btn--cobalt peak-btn--lg"
          onClick={() => trackDownload({ unlockedFromStorage: false })}
        >
          {copy.successButton}
        </a>
        <Link href={`/contact?source=${report}`} className="peak-link peak-form__secondary">
          {copy.successSecondary}
        </Link>
      </div>
    );
  }

  const busy = status === "submitting";
  const freeMail = values.email.trim().length > 3 && touched.email && isFreeMail(values.email);

  return (
    <form onSubmit={submit} noValidate className="peak-form" aria-busy={busy}>
      <fieldset disabled={busy} className="peak-form__fields">
        <div className="peak-form__row">
          <FloatingLabelInput
            id={fid("firstName")}
            label={LABELS.firstName}
            name="firstName"
            autoComplete="given-name"
            required
            value={values.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            onBlur={() => touch("firstName")}
            error={showError("firstName") ? errors.firstName : undefined}
          />
          <FloatingLabelInput
            id={fid("lastName")}
            label={LABELS.lastName}
            name="lastName"
            autoComplete="family-name"
            required
            value={values.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            onBlur={() => touch("lastName")}
            error={showError("lastName") ? errors.lastName : undefined}
          />
        </div>
        <FloatingLabelInput
          id={fid("email")}
          label={LABELS.email}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          onBlur={() => touch("email")}
          error={showError("email") ? errors.email : undefined}
          hint={freeMail && !showError("email") ? copy.freeMailHint : undefined}
        />
        <FloatingLabelInput
          id={fid("company")}
          label={LABELS.company}
          name="company"
          autoComplete="organization"
          required
          value={values.company}
          onChange={(e) => set("company", e.target.value)}
          onBlur={() => touch("company")}
          error={showError("company") ? errors.company : undefined}
        />
        <FloatingLabelInput
          id={fid("companyWebsite")}
          label={LABELS.companyWebsite}
          name="companyWebsite"
          type="url"
          inputMode="url"
          autoComplete="url"
          required
          value={values.companyWebsite}
          onChange={(e) => set("companyWebsite", e.target.value)}
          onBlur={() => touch("companyWebsite")}
          error={showError("companyWebsite") ? errors.companyWebsite : undefined}
        />
        <div className="peak-form__row">
          <FloatingLabelInput
            id={fid("postcode")}
            label={LABELS.postcode}
            name="postcode"
            autoComplete="postal-code"
            autoCapitalize="characters"
            maxLength={16}
            required
            value={values.postcode}
            onChange={(e) => set("postcode", e.target.value.toUpperCase())}
            onBlur={() => touch("postcode")}
            error={showError("postcode") ? errors.postcode : undefined}
          />
          <FloatingLabelInput
            id={fid("weeklyVolume")}
            label={LABELS.weeklyVolume}
            name="weeklyVolume"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            required
            value={values.weeklyVolume}
            onChange={(e) => set("weeklyVolume", e.target.value.replace(/[^\d]/g, ""))}
            onBlur={() => touch("weeklyVolume")}
            error={showError("weeklyVolume") ? errors.weeklyVolume : undefined}
            hint={!showError("weeklyVolume") ? "Numbers only" : undefined}
          />
        </div>

        <label htmlFor={fid("optin")} className="peak-form__optin">
          <Checkbox
            id={fid("optin")}
            checked={values.marketingOptIn}
            onCheckedChange={(c) => set("marketingOptIn", c === true)}
          />
          <span className="text-body-sm">{copy.optIn}</span>
        </label>

        {/* Honeypot — must stay empty (same pattern as /api/contact). */}
        <input
          type="text"
          name="website"
          value={values.website}
          onChange={(e) => set("website", e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="hidden"
        />
      </fieldset>

      <p className="text-caption peak-form__privacy">
        We&rsquo;ll use your details to send the report and follow up about your peak plan. See our{" "}
        <Link href="/privacy-policy" className="underline underline-offset-2">
          privacy policy
        </Link>
        .
      </p>

      {serverError && (
        <p role="alert" id={fid("error")} className="peak-form__server-error text-body-sm">
          Something went wrong on our side. Try again, or{" "}
          <Link href={`/contact?source=${report}`} className="underline underline-offset-2">
            contact us
          </Link>{" "}
          and we&rsquo;ll send it over.
        </p>
      )}

      <button type="submit" className="peak-btn peak-btn--cobalt peak-btn--lg w-full" disabled={busy}>
        {busy ? (
          <>
            <Loader2 className="peak-spin" aria-hidden /> Sending…
          </>
        ) : (
          copy.submit
        )}
      </button>
    </form>
  );
}
