import FaqSection from "@/components/sections/FaqSection";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/metadata";
import { getIntegrationsByType } from "@/lib/data";
import { BFCM } from "@/lib/bfcm-config";
import PeakProvider from "@/components/peak/PeakProvider";
import PeakFlipCards from "@/components/peak/PeakFlipCards";
import ClosingCTA from "@/components/sections/ClosingCTA";
import {
  BfcmDownload,
  BfcmGap,
  BfcmHero,
  BfcmMarket,
  BfcmPlaybook,
  BfcmSecondCarrier,
  BfcmTalk,
} from "@/components/bfcm/BfcmSections";
import "@/components/peak/peak.css";
import "@/components/bfcm/bfcm.css";

export const metadata = buildMetadata({
  title: "BFCM 2026 report: Black Friday shipping data",
  description:
    "What UK shippers did differently over Black Friday and Cyber Monday 2026, from over 2 million parcels. See the key findings and download the report.",
  path: "/bfcm",
});

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Resources", path: "/resources" },
  { name: "BFCM report", path: "/bfcm" },
];

export default function BfcmPage() {
  const couriers = getIntegrationsByType("carrier").map(({ id, name, logo }) => ({ id, name, logo }));
  const coverAlt = `Cover of the ITD Global BFCM ${BFCM.edition} report`;

  return (
    <>
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema([...BFCM.faq])]} />

      <div className="peak-skin peak-tokens bfcm-page">
        <PeakProvider
          report="bfcm"
          delivery="email"
          edition={BFCM.edition}
          stickyLabel={BFCM.downloadLabel}
          images={{ cover: BFCM.coverImage, spread: BFCM.previewImage }}
          copy={{ ...BFCM.dialog, inside: [...BFCM.dialog.inside] }}
        >
          <BfcmHero
            hero={BFCM.hero}
            buttonLabel={BFCM.downloadLabel}
            coverSrc={BFCM.coverImage}
            coverAlt={coverAlt}
          />

          {/* Open: market context, then the headline finding */}
          <BfcmMarket market={BFCM.market} />
          <BfcmGap gap={BFCM.gap} />

          {/* Teased: the numbers stop before the day that matters */}
          <BfcmSecondCarrier data={BFCM.secondCarrier} />
          <section className="bfcm-cards" data-analytics-location="bfcm_insights">
            <div className="bfcm-wrap">
              <h2 className="bfcm-h2">{BFCM.flipCards.heading}</h2>
              <PeakFlipCards
                cards={BFCM.flipCards.cards}
                backEyebrow={BFCM.flipCards.backEyebrow}
                backLink={BFCM.flipCards.backLink}
                label={BFCM.flipCards.heading}
              />
              <p className="text-caption bfcm-cards__foot">{BFCM.flipCards.footnote}</p>
            </div>
          </section>

          {/* Locked: one move open, three in the report */}
          <BfcmPlaybook playbook={BFCM.playbook} />

          <BfcmDownload
            download={BFCM.download}
            inside={BFCM.dialog.inside}
            insideHeading={BFCM.dialog.insideHeading}
            buttonLabel={BFCM.downloadLabel}
            coverSrc={BFCM.coverImage}
            coverAlt={coverAlt}
          />

          <BfcmTalk talk={BFCM.talk} couriers={couriers} />

          <div className="bg-bg-secondary" data-analytics-location="bfcm_faq">
            <FaqSection items={[...BFCM.faq]} heading="FAQ" />
          </div>

          {/* The site's standard closing section, as on every other page.
              data-peak-hide-sticky: the sticky download bar steps aside here. */}
          <div data-peak-hide-sticky="true">
            <ClosingCTA headline={BFCM.closing.headline} subtitle={BFCM.closing.subtitle} />
          </div>
        </PeakProvider>
      </div>
    </>
  );
}
