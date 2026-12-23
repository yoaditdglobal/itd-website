/**
 * BFCM report page (/bfcm) — the ONE file to edit each year. Sibling of
 * peak-config.ts; the page reuses the /peak gate, dialog and hero.
 *
 * What is open, teased and withheld is a deliberate choice:
 *  - OPEN: the market context and the headline finding (21% → 35% lead).
 *  - TEASED: the second-carrier chart stops before Cyber Monday, the flip cards
 *    give half an answer, the playbook shows move 1 of 4.
 *  - WITHHELD: failed-delivery rates, connected-shop speeds, order-to-label
 *    times, the service mix, the three shipper examples and moves 2 to 4.
 *
 * NEVER put a withheld figure in this file: everything here is rendered into
 * the page, so a "locked" value would be readable in the HTML. Locked items
 * carry a topic label only. All figures come from the published report.
 */

export const BFCM = {
  edition: "2026",
  /** PDF under server-assets/reports/ (not public: it is only ever emailed). */
  reportFile: "bfcm/itd-bfcm-report-2026.pdf",
  coverImage: "/reports/bfcm/bfcm-report-2026-cover-v2.png", // 1754×1240
  /** Page 2 of the report, blurred in the file itself. */
  previewImage: "/reports/bfcm/bfcm-report-2026-preview-blurred.jpg",

  downloadLabel: "Download Now",

  /** Standard closing section (Get Quote + Contact Sales), shared with the rest of the site. */
  closing: {
    headline: "See what a second carrier would cost you",
    subtitle:
      "The Parcel Rate Checker compares live carriers on the postcodes you ship from. Put in your dims, weight and current rate to see the gap.",
  },

  hero: {
    eyebrow: "BFCM 2026 report",
    h1: "Who held on to their volume this Black Friday?",
    sub: "We compared over 2 million parcels from more than 700 UK shippers across the last two peaks. The ones who came out ahead tended to have more than one carrier in place.",
  },

  market: {
    h2: "A record weekend, but a weaker Black Friday for some",
    intro:
      "Shoppers spent more online than ever this Black Friday to Cyber Monday. Established retailers still had a weaker Black Friday than last year.",
    stats: [
      { value: "£4.12bn", line: "spent online in the UK from Black Friday to Cyber Monday, up 8.6%", source: "Adobe" },
      { value: "−6.4%", line: "Black Friday online revenue at established UK retailers, year on year", source: "IMRG" },
    ],
  },

  gap: {
    eyebrow: "Parcel volume kept, against last year",
    heading: "Peak widened the gap",
    body: "Shippers using two or more carriers were already ahead in the autumn. At peak, they kept 35% more of their parcel volume than shippers relying on one.",
    /** Multi-carrier lead over single-carrier, in %. Single-carrier = 100. */
    periods: [
      { label: "September and October", lead: 21 },
      { label: "Peak", lead: 35 },
    ],
    footnote:
      "Shippers sending parcels in both peaks. Growing shippers tend to add carriers, so part of the lead is momentum. The data shows a link and cannot prove cause.",
    link: "See what sat behind the gap",
  },

  secondCarrier: {
    eyebrow: "Share of parcels on a second carrier",
    heading: "Then Cyber Monday hit",
    body: "On a normal day, multi-carrier shippers send 14% of their parcels on a second carrier. By Black Friday it was 17%. The report shows how far they leaned on it when Cyber Monday landed.",
    bars: [
      { label: "Normal day", value: 14 },
      { label: "Black Friday", value: 17 },
    ],
    lockedLabel: "Cyber Monday",
    lockedQuestion: "How high did it go?",
    lockLabel: "Unlock",
    unlockedLabel: "See it",
    footnote: "Multi-carrier shippers, peak 2025 and 2026 combined. The Cyber Monday bar is not to scale.",
  },

  flipCards: {
    heading: "Three things peak 2026 settled",
    backEyebrow: "The short answer",
    backLink: "Get the report",
    footnote:
      "Tracking covered more parcels in 2026 than in 2025, and shippers who add channels are often growing already. Both may explain part of these gains.",
    cards: [
      {
        id: "marketplace",
        front: "Which marketplace took share from Amazon?",
        back: "Temu. 70% more shippers now sell there. How the other marketplaces moved is in the report.",
      },
      {
        id: "speed",
        front: "Did carriers slow down under the pressure?",
        back: "They got quicker. Parcels reached a first scan 30% faster than in 2025. Which order sources gained the most is in the report.",
      },
      {
        id: "channel",
        front: "Does adding a sales channel pay off at peak?",
        back: "Shippers who added one grew 73%. How that compares with shippers who stayed put is in the report.",
      },
    ],
  },

  playbook: {
    h2: "Four moves for peak 2027",
    open: {
      title: "Set up a second carrier and route each parcel to the right one",
      why: "Multi-carrier shippers kept 35% more of their parcel volume at peak.",
    },
    /** Topic only — the move itself stays in the report. */
    locked: ["Getting orders to a label", "Where you sell", "Delivery choice at checkout"],
    lockLabel: "In the report",
    unlockedLabel: "Open the report",
  },

  /** The page's main call to action. Its list is dialog.inside. */
  download: {
    h2: "Get the full BFCM report",
    body: "15 pages on what UK shippers did differently at peak. The four moves are easier to make in a quiet month than in November.",
    note: "Free to download. You don't need to be an ITD customer.",
  },

  talk: {
    h2: "Get your second carrier in place early",
    /** `{courierCount}` is replaced with the live carrier count from data.ts. */
    body: "Connexx gives you {courierCount} couriers on one platform, at rates built on ITD's buying power. Our team will help you pick the right one to add and test it well before next peak.",
    button: "Talk to our team",
    customerLink: "Already a customer? Get Support in Connexx.",
  },

  faq: [
    {
      question: "Do I need to be an ITD customer to download the report?",
      answer: "No. It's free for anyone shipping in the UK.",
    },
    {
      question: "Where does the data come from?",
      answer:
        "Connexx label data from over 2 million parcels sent by more than 700 UK shippers across peak 2025 and peak 2026. Results are combined, and neither shippers nor carriers are named. Market figures come from Adobe, IMRG and nShift.",
    },
    {
      question: "What counts as a multi-carrier shipper?",
      answer: "Any shipper who used two or more carriers during the peak.",
    },
    {
      question: "Does adding a second carrier guarantee more volume?",
      answer:
        "No. The data shows a link and cannot prove cause, and shippers who are already growing tend to add carriers. The report sets out what we measured and how.",
    },
    {
      question: "How is this different from the Peak report?",
      answer:
        "The Peak report helps you plan for the season, using the previous year's volumes. This one looks at what happened over Black Friday and Cyber Monday 2026, and what to change for 2027.",
    },
    {
      question: "When should I set up a second carrier?",
      answer:
        "Start now if you can. You'll have time to test it on real orders before volume climbs again in November.",
    },
  ],

  dialog: {
    title: "Get the BFCM 2026 report",
    sub: "Tell us where to send it. It arrives by email in a minute or two.",
    insideHeading: "Inside the report",
    inside: [
      "How far shippers leaned on a second carrier on Cyber Monday",
      "Marketplace share, Amazon to Temu",
      "Three shippers who made one change, and what happened next",
      "All four moves for peak 2027",
    ],
    freeMailHint: "A work email helps us send the right follow-up.",
    optIn: "Send me ITD's shipping insights by email. You can unsubscribe at any time.",
    submit: "Send me the report",
    successTitle: "Check your inbox",
    /** `{email}` is replaced with the address entered. */
    successLine: "We've sent the report to {email}. It should arrive in a minute or two.",
    /** Shown with the download button only if the email could not be sent. */
    successFallbackLine: "We couldn't email it just now. Our team will send it to you shortly.",
    successButton: "Download Now",
    successSecondary: "Talk to our team",
  },
} as const;
