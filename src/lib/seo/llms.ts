/**
 * llms.txt, llms-full.txt and the markdown mirrors, generated from the same
 * data the pages render from (site-config, lib/data.ts, lib/glossary.ts), so
 * they cannot drift from the site the way the old hand-written public/llms.txt
 * did (it listed six case studies that never existed on the site).
 *
 * Honesty note: llms.txt, llms-full.txt and markdown mirrors are cheap hygiene.
 * No major AI vendor has said it reads them for third-party sites, and there is
 * no evidence they affect ranking or citations.
 */
import { SITE_URL, SITE_NAME, ENTITY_LINE } from "@/lib/site-config";
import { caseStudies, type CaseStudy } from "@/lib/data";
import { GLOSSARY_ENTRIES, categories } from "@/lib/glossary";

/** House style: no em or en dashes in generated text. */
export function plain(text: string): string {
  return text
    .replace(/\s*\u2014\s*/g, ", ")
    .replace(/(\d)\s*\u2013\s*(\d)/g, "$1 to $2")
    .replace(/\s*\u2013\s*/g, ", ");
}

const url = (path: string) => `${SITE_URL}${path}`;
const link = (label: string, path: string, note: string) => `- [${label}](${url(path)}): ${note}`;

export const CASE_STUDY_BASE = "/resources/case-studies";
export const GLOSSARY_PATH = "/resources/glossary";

/** Pages with a markdown mirror at <path>.md (served by app/md/[[...slug]]/route.ts). */
export function markdownPaths(): string[] {
  return [GLOSSARY_PATH, ...caseStudies.map((cs) => `${CASE_STUDY_BASE}/${cs.slug}`)];
}

export function buildLlmsTxt(): string {
  const stories = caseStudies.map((cs) =>
    link(cs.brandName, `${CASE_STUDY_BASE}/${cs.slug}`, `${cs.industry}. ${cs.oneLiner ?? cs.metric}`),
  );

  const out = [
    `# ${SITE_NAME}`,
    "",
    `> ${ENTITY_LINE}`,
    "",
    "ITD Global (Interdelta Ltd) is a UK shipping company founded in 2004, based in Heywood, Manchester. Its platform, Connexx, connects Royal Mail, DPD, Evri, DHL, UPS, FedEx, Amazon Shipping and other carriers in one dashboard, with customs automation for export and import. It integrates with Shopify, WooCommerce, Magento, Amazon, eBay, Etsy, Oracle NetSuite, Linnworks, Mintsoft, Veeqo, ShipStation and other commerce and operations platforms.",
    "",
    "## Product",
    "",
    link("Connexx platform", "/connexx", "the multi-carrier shipping, customs and analytics platform. Modules: rates engine, multi-carrier dispatch, customs automation, returns, analytics, integrations."),
    "",
    "## Solutions by buyer type",
    "",
    link("eCommerce", "/solutions/ecommerce", "for online retailers shipping direct to consumer across the UK and internationally."),
    link("Marketplace seller", "/solutions/marketplace-seller", "for Amazon, eBay, Etsy, TikTok Shop and other marketplace sellers managing SLA compliance and penalty fee exposure."),
    link("3PL", "/solutions/3pl", "for third-party logistics providers running multi-brand, multi-client fulfilment with child accounts and per-client reporting."),
    link("B2B manufacturing", "/solutions/b2b", "for manufacturers and wholesalers shipping palletised B2B orders through ERP-connected dispatch."),
    link("Enterprise", "/solutions/enterprise", "for large shippers consolidating multiple carrier contracts under a single platform."),
    link("Small business", "/solutions/small-business", "for growing UK SMBs needing one platform across every UK carrier."),
    link("Brands", "/solutions/brands", "for brands building the parcel journey around reliable, on-time delivery, with choice at checkout."),
    link("Export", "/solutions/export", "for outbound international shipments needing automated customs documentation, HS code lookup, EORI and IOSS handling."),
    link("Import", "/solutions/import", "for inbound shipments needing pre-clearance, duty calculation and customs visibility."),
    "",
    "## Shipping coverage",
    "",
    link("UK domestic", "/shipping/domestic", "every mainland UK postcode, Highlands and Islands, Channel Islands, Northern Ireland."),
    link("International", "/shipping/international", "export and import with customs automation."),
    link("Freight", "/shipping/freight", "palletised and consignment freight across UK, EU and global lanes."),
    "",
    "## Integrations",
    "",
    link("Carrier integrations", "/integrations/carriers", "every carrier connected to Connexx."),
    link("Technology integrations", "/integrations/tech", "commerce, marketplace, ERP and WMS connections."),
    link("ERP and WMS", "/integrations/erp-wms", "NetSuite, Linnworks, Mintsoft, Veeqo, Selro, StoreFeeder, ShipHero."),
    link("eCommerce and logistics", "/integrations/ecommerce-logistics", "Shopify, WooCommerce, Magento, ShipStation."),
    link("Marketplaces", "/integrations/marketplaces", "Amazon, eBay, Etsy, Temu, TikTok Shop."),
    "",
    "## Carriers",
    "",
    link("Royal Mail", "/integrations/carriers/royal-mail", "UK national postal carrier: Tracked 24, Tracked 48, Signed, First and Second Class."),
    link("DPD", "/integrations/carriers/dpd", "UK and European parcel: Next Day, Two Day, Saturday."),
    link("Evri", "/integrations/carriers/evri", "UK parcel and ParcelShop network."),
    link("DHL Express", "/integrations/carriers/dhl", "international express delivery."),
    link("Amazon Shipping", "/integrations/carriers/amazon-shipping", "Amazon's UK logistics network."),
    link("UPS", "/integrations/carriers/ups", "domestic and worldwide delivery."),
    link("FedEx", "/integrations/carriers/fedex", "domestic and global parcel and freight."),
    link("Parcel Force", "/integrations/carriers/parcel-force", "tracked parcel delivery."),
    link("InPost", "/integrations/carriers/inpost", "parcel locker delivery network."),
    "",
    "## Guides and reference",
    "",
    link("Importing from China and the Far East to the UK", "/resources/guides/far-east-imports", "a working import guide."),
    link("Fulfilled by Merchant (FBM) on Amazon: UK guide", "/resources/guides/fbm", "Buy Box, dispatch metrics, Buy Shipping, carrier choice and Seller Fulfilled Prime."),
    link("Freight services", "/resources/guides/freight-services", "a working guide for UK freight clients."),
    link("3PL partnership", "/resources/guides/3pl-partnership", "what working with ITD Global looks like for a 3PL."),
    link("Logistics and shipping glossary", GLOSSARY_PATH, `plain-English definitions of ${GLOSSARY_ENTRIES.length} UK and international shipping terms. Markdown: ${url(`${GLOSSARY_PATH}.md`)}`),
    link("Peak season planning report", "/peak", "peak season parcel data from across ITD Global customers, with the downloadable report."),
    "",
    "## Customer stories",
    "",
    ...stories,
    "",
    "## Help and contact",
    "",
    link("Help Centre", "/help", "account, billing, carrier and integration help."),
    link("Developer resources", "/help/developers", "the Connexx REST API, status page, changelog, webhook reference and SDK examples."),
    link("Track a shipment", "/track", "tracking for parcels and freight sent through ITD Global."),
    link("About ITD Global", "/about", "company, leadership and office locations."),
    link("Contact sales", "/contact", "get a tailored proposal and rate card review."),
    "",
    "## Optional",
    "",
    `- [Full text](${url("/llms-full.txt")}): customer stories and glossary in full, as plain markdown.`,
    "",
  ];
  return plain(out.join("\n"));
}

export function caseStudyMarkdown(cs: CaseStudy): string {
  const quotes = cs.quotes?.length
    ? cs.quotes
    : cs.quote
      ? [{ quote: cs.quote, name: cs.quoteAuthor ?? "" }]
      : [];
  const lines = [
    `# ${cs.headline}`,
    "",
    `Source: ${url(`${CASE_STUDY_BASE}/${cs.slug}`)}`,
    "",
    `Customer: ${cs.brandName}. Industry: ${cs.industry}. Headline result: ${cs.metric}.`,
    "",
    cs.summary,
    "",
    "## Challenge",
    "",
    cs.challenge,
    "",
    "## Solution",
    "",
    cs.solution,
    "",
    "## Result",
    "",
    cs.result,
    "",
  ];
  if (cs.stats?.length) {
    lines.push("## Key figures", "", ...cs.stats.map((s) => `- ${s.value} ${s.label}${s.sub ? `: ${s.sub}` : ""}`), "");
  }
  if (cs.atGlance?.length) {
    lines.push("## At a glance", "", ...cs.atGlance.map((a) => `- ${a.label}: ${a.value}`), "");
  }
  for (const q of quotes) {
    lines.push(`> ${q.quote}`, ">", `> ${q.name || cs.brandName}`, "");
  }
  return plain(lines.join("\n"));
}

export function glossaryMarkdown(): string {
  const lines = [
    "# Logistics and shipping glossary",
    "",
    `Source: ${url(GLOSSARY_PATH)}`,
    "",
  ];
  for (const cat of categories) {
    const entries = GLOSSARY_ENTRIES.filter((e) => e.category === cat.key);
    if (!entries.length) continue;
    lines.push(`## ${cat.label}`, "", cat.description, "");
    for (const e of entries) {
      const title = e.code && e.code !== e.name ? `${e.name} (${e.code})` : e.name;
      lines.push(`### ${title}`, "", e.definition, "", e.context, "");
    }
  }
  return plain(lines.join("\n"));
}

export function buildLlmsFullTxt(): string {
  const parts = [
    buildLlmsTxt().replace(/\n## Optional[\s\S]*$/, "\n"),
    "---",
    "",
    "# Customer stories in full",
    "",
    ...caseStudies.map((cs) => caseStudyMarkdown(cs).replace(/^# /, "## ").replace(/\n## /g, "\n### ")),
    "---",
    "",
    glossaryMarkdown().replace(/^# /, "# ").trim(),
    "",
  ];
  return plain(parts.join("\n"));
}

/** Markdown for a mirrored page path, or null when the path has no mirror. */
export function markdownFor(path: string): string | null {
  if (path === GLOSSARY_PATH) return glossaryMarkdown();
  if (path.startsWith(`${CASE_STUDY_BASE}/`)) {
    const slug = path.slice(CASE_STUDY_BASE.length + 1);
    const cs = caseStudies.find((c) => c.slug === slug);
    return cs ? caseStudyMarkdown(cs) : null;
  }
  return null;
}
