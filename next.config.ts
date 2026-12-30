import type { NextConfig } from "next";

// Report-only Content Security Policy. Stage 1 of the CSP rollout: this NEVER
// blocks anything — it only surfaces violations in the browser console so we
// can confirm the allow-list before enforcing. Origins below are the ones the
// site actually calls: Google Analytics (gtag), Fontshare (display font), and
// images over https/data. `'unsafe-inline'` on script/style is intentional for
// the report-only stage (the site has inline GA + JSON-LD scripts and inline
// styles). Enforcement (renaming to `Content-Security-Policy`) is a deliberate
// later step: it requires replacing `'unsafe-inline'` with hashes for the known
// inline scripts (gtag-init + JSON-LD) — nonces are avoided because reading a
// per-request nonce in the root layout would force this static site (105
// prerendered pages) into dynamic rendering.
const cspReportOnly = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.zohopublic.eu https://*.zohocdn.com https://*.zoho.eu https://assets.apollo.io",
  "style-src 'self' 'unsafe-inline' https://api.fontshare.com https://*.zohopublic.eu https://*.zohocdn.com",
  "font-src 'self' data: https://cdn.fontshare.com https://*.zohocdn.com",
  "img-src 'self' data: blob: https:",
  // aplo-evnt.com (apex, no subdomain) is what the Apollo intent pixel actually
  // calls — a `*.aplo-evnt.com` wildcard does NOT match the apex domain.
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.googletagmanager.com https://*.zohopublic.eu wss://*.zohopublic.eu https://*.zoho.eu wss://*.zoho.eu https://assets.apollo.io https://aplo-evnt.com https://*.aplo-evnt.com",
  "frame-ancestors 'none'",
  // outlook.office.com / office365.com — the Microsoft Bookings embed on /contact.
  // bookings.cloud.microsoft — where that embed actually resolves to (the
  // outlook.office.com /book URL frames it); without it the booking widget is
  // blocked the day this policy is enforced.
  // shipsgo.com — the ShipsGo Live Map iframe on /track/freight.
  "frame-src 'self' https://*.zohopublic.eu https://www.googletagmanager.com https://outlook.office.com https://outlook.office365.com https://bookings.cloud.microsoft https://www.linkedin.com https://shipsgo.com",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  // NOTE: add "upgrade-insecure-requests" back when this policy is enforced —
  // in report-only mode browsers ignore it and log a console error.
].join("; ");

const securityHeaders = [
  // Force HTTPS for two years incl. subdomains (preload-eligible).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // The site is never meant to be framed.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy-Report-Only", value: cspReportOnly },
];

const nextConfig: NextConfig = {
  // The gated report PDFs live outside public/ so they have no URL; bundle
  // them into the one route that emails them.
  outputFileTracingIncludes: {
    "/api/peak-report": ["./server-assets/reports/**/*.pdf"],
  },
  images: {
    // Next.js 16 rejects any <Image quality> value not in this list with a
    // production 400 (dev only warns). SolutionHero uses quality={90}, so 90
    // must be allow-listed or every hero image breaks in production.
    qualities: [75, 90],
  },
  // Note: experimental.viewTransition was tried but breaks Next 16 client-side
  // navigation in some configurations (returns "This page couldn't load" on
  // link click). Page transitions deferred until the API stabilises.

  // The in-site Rate Checker was retired in favour of the external tool. Any
  // stale bookmark to the old routes 301s to it instead of 404ing.
  async redirects() {
    return [
      // Long-form alias for the Peak report landing page.
      { source: "/resources/peak-report", destination: "/peak", permanent: true },
      { source: "/resources/bfcm-report", destination: "/bfcm", permanent: true },
      // The report PDFs used to be public files. They are emailed only now, so
      // an old direct link lands on the report page and its form.
      { source: "/reports/peak/:file(.*\\.pdf)", destination: "/peak", permanent: false },
      { source: "/reports/bfcm/:file(.*\\.pdf)", destination: "/bfcm", permanent: false },
      // The Carrier updates sub-listing was folded into the category page
      // (topics cards link straight to articles).
      {
        source: "/help/carrier/updates",
        destination: "/help/carrier",
        permanent: true,
      },
      // The Yodel/InPost article moved into the Carrier category the day
      // after launch; the flat URL was already live.
      {
        source: "/help/yodel-inpost",
        destination: "/help/carrier/yodel-inpost",
        permanent: true,
      },
      {
        source: "/resources/case-studies/pb-fulfilment",
        destination: "/resources/case-studies",
        permanent: true,
      },
      {
        source: "/rate-checker",
        destination: "https://itdglobal-ratechecker.lovable.app/",
        permanent: true,
      },
      {
        source: "/rate-checker/:path*",
        destination: "https://itdglobal-ratechecker.lovable.app/",
        permanent: true,
      },
      // The OddBalls case study was misattributed — the story is Beauty Bay's.
      // The old slug was live + sitemap-indexed, so 301 it to the new one.
      {
        source: "/resources/case-studies/oddballs",
        destination: "/resources/case-studies/beauty-bay",
        permanent: true,
      },
      // Junction 18 / Shruti Designs case study retired (removed from the
      // library). The slug was live + sitemap-indexed → send to the library.
      {
        source: "/resources/case-studies/junction-18-shruti-designs",
        destination: "/resources/case-studies",
        permanent: true,
      },
      // There is no /integrations hub page. The tech pages link to it (a
      // back-link + their breadcrumb parent), so 301 it to the tech integrations
      // landing instead of 404ing.
      {
        source: "/integrations",
        destination: "/integrations/tech",
        permanent: true,
      },
      // The Help Centre moved from /help/centre up to /help. 301 the old hub
      // and every old sub-path so bookmarks and indexed URLs don't 404.
      {
        source: "/help/centre",
        destination: "/help",
        permanent: true,
      },
      {
        source: "/help/centre/:path*",
        destination: "/help/:path*",
        permanent: true,
      },
      // ── Old WordPress site (pre-2026 relaunch) ──────────────────────────
      // Google still indexes the old site's URLs (sitelinks incl. "Track Your
      // Parcel", "Customer Login", "E-Commerce Fulfilment") and they all 404
      // on the new site. 301 every old family to its closest new equivalent
      // so link equity transfers and the stale sitelinks refresh on recrawl.
      // Inventory sourced from the Wayback Machine (2025+ captures).
      // Specific rules must precede their :path* catch-alls (array order wins).
      // Team page retired (July 2026) — leadership lives on /about now.
      { source: "/about/team", destination: "/about", permanent: true },
      { source: "/track-your-parcel", destination: "/track", permanent: true },
      // ShipsGo status emails' "Go Live Position" button links to the old
      // /freighttracking?query=<reference> page (confirmed from a live email).
      // Next carries the ?query= through to the destination automatically.
      { source: "/freighttracking", destination: "/track/freight", permanent: true },
      { source: "/track-your-shipment", destination: "/track", permanent: true },
      { source: "/customer-login", destination: "https://connexx.co.uk/", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/contact-us/:path*", destination: "/contact", permanent: true },
      { source: "/our-services/e-commerce", destination: "/solutions/ecommerce", permanent: true },
      { source: "/our-services/freight", destination: "/shipping/freight", permanent: true },
      { source: "/our-services/parcel", destination: "/shipping/domestic", permanent: true },
      { source: "/our-services", destination: "/shipping", permanent: true },
      { source: "/our-services/:path*", destination: "/shipping", permanent: true },
      { source: "/knowledge-hub", destination: "/resources/guides", permanent: true },
      { source: "/knowledge-hub/:path*", destination: "/resources/guides", permanent: true },
      { source: "/our-customers/case-studies", destination: "/resources/case-studies", permanent: true },
      { source: "/our-customers/industries", destination: "/solutions", permanent: true },
      { source: "/our-customers/industries/:path*", destination: "/solutions", permanent: true },
      { source: "/our-customers", destination: "/resources/case-studies", permanent: true },
      { source: "/our-customers/:path*", destination: "/resources/case-studies", permanent: true },
      { source: "/our-company", destination: "/about", permanent: true },
      { source: "/our-company/:path*", destination: "/about", permanent: true },
      { source: "/our-story", destination: "/about", permanent: true },
      { source: "/why-itd", destination: "/about", permanent: true },
      { source: "/careers", destination: "/about", permanent: true },
      { source: "/our-partners", destination: "/integrations/carriers", permanent: true },
      { source: "/our-partners/:path*", destination: "/integrations/carriers", permanent: true },
      { source: "/faqs", destination: "/help", permanent: true },
      { source: "/terms-conditions", destination: "/terms-of-service", permanent: true },
    ];
  },

  // Markdown mirrors: /resources/glossary.md and /resources/case-studies/<slug>.md
  // are served by app/md/[[...slug]]/route.ts. No Accept-header negotiation:
  // Netlify's CDN cache is not keyed on Accept, so a cached markdown response
  // could reach browsers.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/resources/glossary.md", destination: "/md/resources/glossary" },
        {
          source: "/resources/case-studies/:slug([a-z0-9-]+)\\.md",
          destination: "/md/resources/case-studies/:slug",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  // Baseline security headers on every route (no CORS by design — the
  // same-origin default is the secure posture for these API routes).
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Home page advertises llms.txt, llms-full.txt and the sitemap. No crawler
      // is known to rely on this; it is cheap discovery hygiene.
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value: [
              '</llms.txt>; rel="describedby"; type="text/plain"',
              '</llms-full.txt>; rel="describedby"; type="text/plain"',
              '</sitemap.xml>; rel="sitemap"; type="application/xml"',
            ].join(", "),
          },
        ],
      },
      // The /md/* route is the rewrite target only; keep it out of the index.
      { source: "/md/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
