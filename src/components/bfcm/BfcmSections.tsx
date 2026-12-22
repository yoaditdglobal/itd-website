import { Lock, Package } from "lucide-react";
import PeakCoverTilt from "@/components/peak/PeakCoverTilt";
import PeakDownloadButton from "@/components/peak/PeakDownloadButton";
import type { BFCM } from "@/lib/bfcm-config";
import BfcmInView from "./BfcmInView";

/**
 * Full-width, colour-blocked sections for /bfcm. Locked items receive a label
 * and nothing else, so there is no hidden figure to find in the HTML.
 */

type HeroProps = {
  hero: typeof BFCM.hero;
  buttonLabel: string;
  coverSrc: string;
  coverAlt: string;
};

/** Navy block with the headline; the cover straddles it and the teal block. */
export function BfcmHero({ hero, buttonLabel, coverSrc, coverAlt }: HeroProps) {
  return (
    <section
      data-hero-tone="dark"
      data-peak-hero
      data-analytics-location="bfcm_hero"
      className="bfcm-hero bleed-nav"
    >
      <div className="bfcm-wrap bfcm-hero__top">
        <p className="text-eyebrow bfcm-hero__eyebrow hero-entrance-h1">{hero.eyebrow}</p>
        <h1 className="bfcm-hero__h1 hero-entrance-h1">{hero.h1}</h1>
      </div>
      <div className="bfcm-hero__base">
        <div className="bfcm-wrap bfcm-hero__grid">
          <div className="bfcm-hero__copy">
            <p className="text-body-lg hero-entrance-sub">{hero.sub}</p>
            <div className="mt-7 hero-entrance-cta">
              <PeakDownloadButton trigger="hero" variant="unstyled" className="bfcm-btn">
                {buttonLabel}
              </PeakDownloadButton>
            </div>
          </div>
          <div className="bfcm-hero__cover hero-entrance-aside">
            <PeakCoverTilt src={coverSrc} alt={coverAlt} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Two giant figures side by side: one up, one sinking. */
export function BfcmMarket({ market }: { market: typeof BFCM.market }) {
  return (
    <section data-analytics-location="bfcm_market">
      <div className="bfcm-wrap bfcm-market__head">
        <h2 className="bfcm-h2">{market.h2}</h2>
        <p className="text-body-lg">{market.intro}</p>
      </div>
      <BfcmInView>
        <dl className="bfcm-split">
          {market.stats.map((s) => (
            <div key={s.value} className="bfcm-split__half">
              <dt className="bfcm-split__num">{s.value}</dt>
              <dd className="text-body-lg">
                {s.line} <span className="whitespace-nowrap">({s.source})</span>
              </dd>
            </div>
          ))}
        </dl>
      </BfcmInView>
    </section>
  );
}

/** Right edge of the race track (single-carrier = 100). */
const TRACK_MAX = 135;

/** The headline finding as a race: same start line, one lane runs further. */
export function BfcmGap({ gap }: { gap: typeof BFCM.gap }) {
  return (
    <section className="bfcm-gap" data-analytics-location="bfcm_gap">
      <div className="bfcm-wrap">
        <p className="text-eyebrow bfcm-gap__eyebrow">{gap.eyebrow}</p>
        <div className="bfcm-gap__head">
          <h2 className="bfcm-h2">{gap.heading}</h2>
          <p className="text-body-lg">{gap.body}</p>
        </div>
        <BfcmInView className="bfcm-race">
          {gap.periods.map((p) => (
            <div
              key={p.label}
              role="img"
              aria-label={`${p.label}: multi-carrier shippers kept ${p.lead}% more volume than single-carrier shippers.`}
            >
              <p className="text-heading-lg bfcm-race__label">{p.label}</p>
              <div className="bfcm-race__lane bfcm-race__lane--one" style={{ width: `${(100 / TRACK_MAX) * 100}%` }}>
                <span className="text-label">One carrier</span>
                <Package aria-hidden />
              </div>
              <div
                className="bfcm-race__lane bfcm-race__lane--two"
                style={{ width: `${((100 + p.lead) / TRACK_MAX) * 100}%` }}
              >
                <span className="text-label">Two or more</span>
                <span className="bfcm-race__lead" style={{ width: `${(p.lead / (100 + p.lead)) * 100}%` }}>
                  +{p.lead}%
                </span>
              </div>
            </div>
          ))}
        </BfcmInView>
        <div className="bfcm-gap__foot">
          <PeakDownloadButton trigger="gap_link" variant="inline">
            {gap.link}
          </PeakDownloadButton>
          <p className="text-caption">{gap.footnote}</p>
        </div>
      </div>
    </section>
  );
}

/** Numbers that step up in size, then a locked third. Its size is not to scale. */
export function BfcmSecondCarrier({ data }: { data: typeof BFCM.secondCarrier }) {
  return (
    <section className="bfcm-second" data-analytics-location="bfcm_second_carrier">
      <div className="bfcm-wrap">
        <p className="text-eyebrow">{data.eyebrow}</p>
        <div className="bfcm-gap__head">
          <h2 className="bfcm-h2">{data.heading}</h2>
          <p className="text-body-lg">{data.body}</p>
        </div>
        <BfcmInView>
          <ul className="bfcm-days">
            {data.bars.map((b) => (
              <li key={b.label}>
                <span className="bfcm-days__num">{b.value}%</span>
                <span className="text-heading-lg">{b.label}</span>
              </li>
            ))}
            <li className="bfcm-days__locked">
              <span className="bfcm-days__num" aria-hidden>
                ?%
              </span>
              <span className="text-heading-lg">{data.lockedLabel}</span>
              <PeakDownloadButton
                trigger="second_carrier_lock"
                variant="unstyled"
                className="bfcm-lock bfcm-days__lock"
                aria-label={`${data.lockedLabel}: ${data.lockLabel}`}
              >
                <Lock aria-hidden /> {data.lockLabel}
              </PeakDownloadButton>
            </li>
          </ul>
        </BfcmInView>
        <p className="text-caption bfcm-second__foot">{data.footnote}</p>
      </div>
    </section>
  );
}

export function BfcmPlaybook({ playbook, buttonLabel }: { playbook: typeof BFCM.playbook; buttonLabel: string }) {
  return (
    <section className="bfcm-playbook" data-analytics-location="bfcm_playbook">
      <div className="bfcm-wrap bfcm-gap__head">
        <h2 className="bfcm-h2">{playbook.h2}</h2>
        <p className="text-body-lg">{playbook.intro}</p>
      </div>
      <ol className="bfcm-moves">
        <li className="bfcm-move bfcm-move--open">
          <div className="bfcm-wrap bfcm-move__row">
            <span className="bfcm-move__num" aria-hidden>
              1
            </span>
            <p className="bfcm-move__title">{playbook.open.title}</p>
            <p className="text-body-md">{playbook.open.why}</p>
          </div>
        </li>
        {playbook.locked.map((topic, i) => (
          <li key={topic} className="bfcm-move bfcm-move--locked">
            <div className="bfcm-wrap bfcm-move__row">
              <span className="bfcm-move__num" aria-hidden>
                {i + 2}
              </span>
              <p className="bfcm-move__title">{topic}</p>
              <div>
                <PeakDownloadButton
                  trigger="playbook_lock"
                  cardId={`move-${i + 2}`}
                  variant="unstyled"
                  className="bfcm-lock bfcm-move__lock"
                  aria-label={`Move ${i + 2}, ${topic}: ${playbook.lockLabel}`}
                >
                  <Lock aria-hidden /> {playbook.lockLabel}
                </PeakDownloadButton>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="bfcm-wrap bfcm-playbook__close">
        <p className="text-body-lg">{playbook.closingLine}</p>
        <PeakDownloadButton trigger="insights_button" variant="yellow" className="peak-btn--lg">
          {buttonLabel}
        </PeakDownloadButton>
      </div>
    </section>
  );
}
