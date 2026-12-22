import ScrollReveal from "@/components/animations/ScrollReveal";
import FaqSection from "@/components/sections/FaqSection";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/metadata";
import { getIntegrationsByType } from "@/lib/data";
import { BFCM } from "@/lib/bfcm-config";
import PeakProvider from "@/components/peak/PeakProvider";
import PeakHero from "@/components/peak/PeakHero";
import PeakFlipCards from "@/components/peak/PeakFlipCards";
import PeakTalkBand from "@/components/peak/PeakTalkBand";
import PeakDownloadButton from "@/components/peak/PeakDownloadButton";
import { BfcmGap, BfcmPlaybook, BfcmSecondCarrier } from "@/components/bfcm/BfcmSections";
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

      <div className="peak-skin peak-tokens">
        <PeakProvider
          report="bfcm"
          edition={BFCM.edition}
          reportPath={BFCM.reportPath}
          stickyLabel={BFCM.downloadLabel}
          images={{ cover: BFCM.coverImage, spread: BFCM.previewImage }}
          copy={{ ...BFCM.dialog, inside: [...BFCM.dialog.inside] }}
        >
          <PeakHero
            report="bfcm"
            eyebrow={BFCM.hero.eyebrow}
            h1={BFCM.hero.h1}
            sub={BFCM.hero.sub}
            buttonLabel={BFCM.downloadLabel}
            coverSrc={BFCM.coverImage}
            coverAlt={`Cover of the ITD Global BFCM ${BFCM.edition} report`}
          />

          {/* Open: market context, then the headline finding */}
          <section className="peak-insights" data-analytics-location="bfcm_insights">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <ScrollReveal>
                <div className="max-w-3xl">
                  <h2 className="text-display-lg text-text-primary">{BFCM.market.h2}</h2>
                  <p className="text-body-lg text-text-secondary mt-4">{BFCM.market.intro}</p>
                </div>
                <dl className="bfcm-stats">
                  {BFCM.market.stats.map((s) => (
                    <div key={s.value}>
                      <dt className="text-stat-3xl">{s.value}</dt>
                      <dd className="text-body-md text-text-secondary">
                        {s.line} <span className="whitespace-nowrap">({s.source})</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </ScrollReveal>

              <ScrollReveal className="mt-12 md:mt-16">
                <BfcmGap gap={BFCM.gap} />
              </ScrollReveal>

              {/* Teased: the chart stops before the day that matters */}
              <ScrollReveal className="mt-6 md:mt-8">
                <BfcmSecondCarrier data={BFCM.secondCarrier} />
              </ScrollReveal>

              <ScrollReveal className="mt-16 md:mt-24">
                <h2 className="text-display-md text-text-primary text-center">{BFCM.flipCards.heading}</h2>
                <div className="mt-8 md:mt-10">
                  <PeakFlipCards
                    cards={BFCM.flipCards.cards}
                    backEyebrow={BFCM.flipCards.backEyebrow}
                    backLink={BFCM.flipCards.backLink}
                    label={BFCM.flipCards.heading}
                  />
                </div>
              </ScrollReveal>
            </div>
          </section>

          {/* Locked: one move open, three in the report */}
          <section className="peak-insights bg-bg-secondary" data-analytics-location="bfcm_playbook">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <ScrollReveal>
                <h2 className="text-display-lg text-text-primary">{BFCM.playbook.h2}</h2>
                <p className="text-body-lg text-text-secondary mt-4">{BFCM.playbook.intro}</p>
                <div className="mt-8 md:mt-10">
                  <BfcmPlaybook playbook={BFCM.playbook} />
                </div>
                <div className="mt-10 md:mt-12 text-center">
                  <p className="text-body-lg text-text-secondary">{BFCM.playbook.closingLine}</p>
                  <div className="mt-6">
                    <PeakDownloadButton trigger="insights_button" variant="cobalt" className="peak-btn--lg">
                      {BFCM.downloadLabel}
                    </PeakDownloadButton>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </section>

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
