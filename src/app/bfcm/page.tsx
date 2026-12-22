import FaqSection from "@/components/sections/FaqSection";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/metadata";
import { getIntegrationsByType } from "@/lib/data";
import { BFCM } from "@/lib/bfcm-config";
import PeakProvider from "@/components/peak/PeakProvider";
import PeakFlipCards from "@/components/peak/PeakFlipCards";
import PeakTalkBand from "@/components/peak/PeakTalkBand";
import PeakDownloadButton from "@/components/peak/PeakDownloadButton";
import { BfcmGap, BfcmHero, BfcmMarket, BfcmPlaybook, BfcmSecondCarrier } from "@/components/bfcm/BfcmSections";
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
  const courierCount = getIntegrationsByType("carrier").length;

  return (
    <>
      <JsonLd data={[breadcrumbSchema(CRUMBS), faqSchema([...BFCM.faq])]} />

      <div className="peak-skin peak-tokens bfcm-page">
        <PeakProvider
          report="bfcm"
          edition={BFCM.edition}
          reportPath={BFCM.reportPath}
          stickyLabel={BFCM.downloadLabel}
          images={{ cover: BFCM.coverImage, spread: BFCM.previewImage }}
          copy={{ ...BFCM.dialog, inside: [...BFCM.dialog.inside] }}
        >
          <BfcmHero
            hero={BFCM.hero}
            buttonLabel={BFCM.downloadLabel}
            coverSrc={BFCM.coverImage}
            coverAlt={`Cover of the ITD Global BFCM ${BFCM.edition} report`}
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
            </div>
          </section>

          {/* Locked: one move open, three in the report */}
          <BfcmPlaybook playbook={BFCM.playbook} buttonLabel={BFCM.downloadLabel} />

          <PeakTalkBand
            report="bfcm"
            h2={BFCM.talk.h2}
            body={BFCM.talk.body}
            courierCount={courierCount}
            buttonLabel={BFCM.talk.button}
            customerLine={BFCM.talk.customerLink}
          />

          <div className="bg-bg-secondary" data-analytics-location="bfcm_faq">
            <FaqSection items={[...BFCM.faq]} heading="FAQ" />
            <div className="px-4 pb-16 md:pb-20 -mt-4 text-center">
              <PeakDownloadButton
                trigger="faq_button"
                variant="cobalt"
                className="peak-btn--lg"
                data-peak-faq-cta="true"
              >
                {BFCM.downloadLabel}
              </PeakDownloadButton>
            </div>
          </div>
        </PeakProvider>
      </div>
    </>
  );
}
