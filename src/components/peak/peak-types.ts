/**
 * Shared, client-safe types for the /peak page. No values live here — the
 * year-specific config (src/lib/peak-config.ts) is server-only; the server page
 * passes serialisable props built from it.
 */

export type CurveTabKey = "all" | "ecommerce" | "marketplace" | "international";

export type PeakWeek = {
  /** ISO week-start date, e.g. "2025-11-24". */
  iso: string;
  /** Tooltip / table label, e.g. "Week of 24 Nov". */
  label: string;
  /** Axis label, e.g. "24 Nov". */
  short: string;
};

/**
 * What the chart receives per segment. Locked segments never carry values:
 * `shape` is the series normalised to 0..1 and `baseline` is where the
 * "normal week" (100) sits in that space — one unknown (the span) remains, so
 * the real uplift cannot be recovered from the DOM, the RSC payload or the
 * bundle.
 */
export type CurveSeriesClient =
  | {
      key: CurveTabKey;
      label: string;
      locked: false;
      values: number[];
      peakIndex: number;
      pin: { label: string };
    }
  | {
      key: CurveTabKey;
      label: string;
      locked: true;
      shape: number[];
      baseline: number;
      peakIndex: number;
      /** The All-parcels line as a shape in the same 0..1 space — comparison only. */
      ghostShape: number[];
      /** What makes this segment different, drawn without figures. */
      annotation: CurveAnnotation;
    };

export type CurveAnnotation =
  | { kind: "band"; range: [number, number]; label: string }
  | { kind: "drop"; index: number; label: string }
  | { kind: "lag"; from: number; to: number; label: string };

/** Per-segment accent colour (line, area, pin/lock, tab underline). */
export const CURVE_ACCENTS: Record<CurveTabKey, string> = {
  all: "#3a9ea5",
  ecommerce: "#ffe500",
  marketplace: "#c4b5fd",
  international: "#7da2ff",
};

export type PeakCurveConfig = {
  weeks: PeakWeek[];
  series: CurveSeriesClient[];
  captions: Record<CurveTabKey, string>;
  /** Weeks at or after this index render blurred; the scrubber stops before it. */
  blurFromIndex: number;
  eyebrow: string;
  baselineLabel: string;
  lockLabel: string;
};

/** Which gated report a page is for. Drives the API config, events and storage key. */
export type ReportId = "peak" | "bfcm";

/**
 * How the visitor gets the PDF. "download": the form unlocks it on the page
 * (and emails a copy). "email": it is only emailed, so a real inbox is needed;
 * the page offers a download only if the email could not be sent.
 */
export type ReportDelivery = "download" | "email";

/** What opened the dialog — sent with the lead and on `peak_form_open`. */
export type PeakTrigger =
  | "hero"
  | "hero_cover"
  | "curve_lock"
  | "flip_card"
  | "insights_button"
  | "download_section"
  | "faq_button"
  | "gap_link"
  | "second_carrier_lock"
  | "playbook_lock"
  | "sticky";

export type PeakUtms = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
};

export type PeakDialogCopy = {
  title: string; // already has {year} resolved
  sub: string;
  insideHeading: string;
  inside: string[];
  freeMailHint: string;
  optIn: string;
  submit: string;
  successTitle: string;
  /** `{email}` is replaced with the address the visitor entered. */
  successLine: string;
  /** Email delivery only: shown with a download button when the email failed. */
  successFallbackLine?: string;
  successButton: string;
  successSecondary: string;
};

export type PeakReportRequest = {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  companyWebsite: string;
  postcode: string;
  weeklyVolume: string;
  marketingOptIn: boolean;
  /** Honeypot — must stay empty. */
  website?: string;
  context: {
    report: ReportId;
    reportEdition: string;
    /** /peak only. */
    curveTab?: CurveTabKey;
    trigger: PeakTrigger;
    cardId?: string;
    pagePath: string;
  } & { utmSource?: string; utmMedium?: string; utmCampaign?: string; utmContent?: string };
};

export type PeakReportResponse = {
  success: true;
  /** Only for a "download" report; the current reports are email-only and never send one. */
  reportUrl?: string;
  /** The report email was accepted for sending. */
  emailed?: boolean;
  persisted?: boolean;
  deduped?: boolean;
};
