# Analytics & lead tracking — measurement spec

GA4 property `G-V31LJTEG1R` (also GTM container `GTM-M6QJM8F6`). This is the single
source of truth for what the site tracks and how leads are counted.

## The one conversion: `generate_lead`

Both the **contact form** and the **chat widget** fire a single GA4 event —
`generate_lead` — **only on a confirmed successful submit** (after the API returns
`ok`). Same event name + schema from both, so GA4 aggregates them as **one
conversion**. This is the event to mark as your **Key Event**.

| param | example | notes |
|---|---|---|
| `lead_source` | `contact_form` \| `chat` \| `peak_report` | which surface produced the lead |
| `form_name` | `contact_sales` \| `peak_report` | contact form / Peak report dialog |
| `shipping_type` | `Export`, `Air Freight`… | contact form |
| `weekly_volume` | `250` | contact form (freight sends quantity) |
| `journey` | `ecommerce`, `3pl`… | chat — ICP journey |
| `intent` | `hot` \| `warm` \| `cold` | chat — intent grade |
| `value` + `currency` | `50`, `GBP` | optional; set `LEAD_VALUE_GBP` in `src/lib/analytics.ts` to enable value-based reporting/bidding |

Code: `src/lib/analytics.ts` owns the schema (`LEAD_EVENT`, `leadParams`, `track`,
`trackLead`). Contact fires via the **GTM dataLayer** (`ContactForm.tsx`); chat fires
via **gtag** (`ChatWidget.tsx`). A "lead" = a **Zoho CRM Lead** (contact → `Lead_Source
"ITD Website"` via Make webhook; chat → `"Chat"` direct). GA events are decoupled
client signals — the CRM is the system of record.

## Peak report (`/peak`)

The Peak report page gates the annual PDF behind a short form (`PeakReportDialog`,
`POST /api/peak-report`). It adds a third lead source and a small funnel vocabulary.
All year-specific values come from `src/lib/peak-config.ts` (`report_edition`).

**Lead counting decision (Yoad, 8 Oct 2026): every successful download fires
`generate_lead`** — existing customers included — with `customer: true|false` so GA4
can segment them. Customers additionally fire `peak_customer_download`.

| event | when | params |
|---|---|---|
| `generate_lead` | confirmed successful submit (prospects AND customers) | `form_name: "peak_report"`, `lead_source: "peak_report"`, `weekly_volume`, `curve_tab`, `trigger`, `report_edition`, `customer` (bool) — via the GTM dataLayer, like the contact form |
| `peak_customer_download` | confirmed successful submit, "Yes, I'm a customer" only | `report_edition` |
| `peak_form_open` | dialog opens | `trigger`, `card_id?` |
| `peak_form_start` | first field interaction per open | `trigger` |
| `peak_report_download` | download link clicked (success state, or a direct link once unlocked) | `report_edition`, `unlocked_from_storage` (bool) |
| `peak_tab_select` | curve segment tab changed | `tab` (`all` \| `ecommerce` \| `marketplace` \| `international`) |
| `peak_curve_scrub` | first scrub per tab per session | `tab` |
| `peak_card_flip` | question card flipped to its answer | `card_id` (`monday` \| `first-scan` \| `returns`) |

`trigger` values: `hero`, `hero_cover`, `curve_lock`, `flip_card`,
`insights_button`, `download_section` (/bfcm), `faq_button`, `sticky`. Section `data-analytics-location`s for
`cta_click`: `peak_hero`, `peak_insights`, `peak_talk`, `peak_faq`, `peak_form`,
`peak_sticky`.

CRM side: prospects ("Not yet") → Make webhook (`leadType: "prospect"`) + Zoho Lead
with `Lead_Source "Peak Report"` (add that value to the Zoho picklist) and a "NEW Peak
report lead" email; customers ("Yes, I'm a customer") → webhook only
(`leadType: "existing_customer"`, no Zoho Lead) + "Customer downloaded the Peak report"
to `PEAK_AM_NOTIFY_EMAIL`. Both get the report email. The PDF under `/reports/*` is
`X-Robots-Tag: noindex` (netlify.toml) so it can't rank and bypass the page.

### BFCM report (`/bfcm`)

Same gate, endpoint and events with a `bfcm_` prefix (`bfcm_form_open`,
`bfcm_form_start`, `bfcm_report_download`, `bfcm_card_flip`) and
`form_name` / `lead_source` = `bfcm_report`. No curve events or `curve_tab`. Extra
`trigger` values: `gap_link`, `second_carrier_lock`, `playbook_lock`. Content lives in
`src/lib/bfcm-config.ts`. Leads use Peak's Make scenario and Google Sheet, told apart by
`leadSource: "BFCM Report"` and `reportEdition: "BFCM 2026"`.

**Make → Zoho mapping (both reports).** The route posts flat keys; the scenario must map
them all, or the Lead arrives with a name and email only: `firstName` → First Name,
`lastName` → Last Name, `email` → Email, `company` → Company, `companyWebsite` → Website,
`postcode` → Postal Code (`Zip_Code`), `currentVolume` → Current Volume, `description` →
Description, `leadSource` → Lead Source (not a fixed "Peak Report"). "BFCM Report" must
exist in the Zoho Lead Source picklist.

**Both reports are email-only.** The form does not unlock a download: the PDF is emailed
(`delivery: "email"` in `/api/peak-report`), the page stays gated and the PDF path is not
in the page. A download button appears only if the email could not be sent, so
`peak_report_download` / `bfcm_report_download` fire only in that fallback. Count report leads on `generate_lead`.

**GA4 admin to-do (can't be done from code):** register `curve_tab`, `trigger`,
`report_edition`, `tab`, `card_id` and `customer` as event-scoped custom dimensions;
confirm the `CE - generate_lead` GTM trigger passes the new params; do NOT mark any
`peak_*` event as a Key Event.

## Funnel diagnostics (engagement, NOT conversions — do not mark as Key Events)

`chat_open`, `chat_guided_start`, `chat_step {step, answer}`, `chat_qualified
{journey, intent}`, `chat_ask_start`, `chat_talk_to_person`, `chat_booking_open`,
`chat_existing_customer`, `chat_resume`, `chat_delete_conversation`, `chat_message`,
`chat_proactive_shown`.

## Link & CTA clicks: `cta_click`

`LinkClickTracker.tsx`, mounted once in `SiteChrome`, uses a single delegated
capture-phase listener on `document`. Every anchor click on the site is captured, so
no component needs instrumenting and new CTAs are covered automatically. In-page
anchors (`#…`), `mailto:` and `tel:` are ignored.

| param | example | notes |
|---|---|---|
| `link_text` | `Contact Us` | visible label, whitespace-collapsed, capped at 100 chars |
| `link_url` | `/solutions/3pl` | internal path + query, or `host + path` when external |
| `link_location` | `nav` \| `footer` \| `closing_cta` \| `body` | read from the nearest `data-analytics-location` ancestor, else by element ancestry |
| `is_lead_cta` | `true` | link points at `/contact` |
| `page_path` | `/shipping/domestic` | the page the click happened **on** |

A section can name its own location by setting `data-analytics-location="…"` on a
wrapper. `ClosingCTA` already does this. This is what powers "which pages send people
to Contact Sales" and click-through on the Shipping and Solutions nav.

## Booking: `booking_view` (and why there is no `booking_complete`)

The Microsoft Bookings embed on `/contact` is a **cross-origin iframe** pointing at
`outlook.office.com`. Nothing inside it is readable from the page, so a completed
booking **cannot** be tracked in GA4 — no event, no callback, no postMessage. Do not
add a "Meetings Booked" tile to any dashboard sourced from GA4.

What exists instead: `booking_view` fires once per page view when the embed is at
least 50% on screen, via IntersectionObserver. Treat it as **intent**, not outcome.
**Booked-meeting counts must come from Outlook**, which is the system of record.

Note `chat_booking_open` is also intent only — it fires when the chat *shows* a
booking card, not when anyone books.

## GA4 setup — state as of 30 Jul 2026

1. ~~Delete the `generate_lead` "Create event" rule~~ — **verified gone.** Admin →
   Events → Custom configurations shows no custom events and no modifications on the
   `itdglobal` stream. Loading `/contact` without submitting pushes only
   `gtm.js`, `js`, `config`, `gtm.dom`, `gtm.load`.
2. **`generate_lead` is marked as a Key Event.** `purchase` is still marked and has no
   data — unmark it so "Key events" equals leads.
3. **Custom dimensions registered** (Admin → Custom definitions, event-scoped):
   `form_name`, `shipping_type`, `weekly_volume` (23 Jul); `lead_source`, `link_text`,
   `link_url`, `link_location`, `is_lead_cta` (30 Jul). Still to add if chat volume
   justifies it: `journey`, `intent`.
4. ~~Double `page_view`~~ — **not happening.** A single `/g/collect` request with
   `en=page_view` fires per load. GTM's Google Tag is the only owner of gtag.
5. **GTM:** the `generate_lead` GA4 tag fires on the `CE - generate_lead` custom event
   trigger and passes `form_name`, `shipping_type`, `weekly_volume`, `lead_source`
   (added in version 5, 30 Jul). `cta_click` and `booking_view` bypass GTM entirely —
   they go direct via gtag, so no container change is needed for them.
6. **Google Ads:** contact keeps its dataLayer push, so a GTM→Ads conversion still
   works. To count chat leads in Ads too, link GA4↔Ads and import the `generate_lead`
   key event.

## Data quality: the 30 July 2026 cutoff

**GA4 lead data before 30 Jul 2026 is inflated and must not be used as a baseline.**
In the 28 days to 29 Jul, GA4 recorded 169 `generate_lead` events from 68 users
(2.49 each) against only 131 `form_start` events. More submissions than form starts is
impossible. Clean tracking landed 30 Jul (`a82c7a9`); the correct dataLayer push
landed 23 Jul (`7bd5238`). Any report should start its date range at 30 Jul 2026.

## Known gaps (follow-ups)

- **No Consent Mode / cookie banner** — analytics fire unconditionally. For UK/EU
  compliance add a consent banner + GA4 Consent Mode v2 (separate task).
- `LEAD_VALUE_GBP` is `0` (value omitted) until a real average lead value is set.
- **Booked meetings are not measurable in GA4** (see above). Counting them needs a
  pull from Outlook, or replacing the iframe with a flow that returns to a
  confirmation page on this domain.
- Nav dropdown *opens* (Shipping, Solutions) are not tracked, only the link clicks
  inside them. Add if open-rate vs click-rate becomes a question.
