import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Download, Lock } from "lucide-react";
import PeakCoverTilt from "@/components/peak/PeakCoverTilt";
import PeakDownloadButton from "@/components/peak/PeakDownloadButton";
import type { BFCM } from "@/lib/bfcm-config";
import { CONNEXX_SUPPORT_URL } from "@/lib/site-config";
import BfcmCountUp from "./BfcmCountUp";
import BfcmInView from "./BfcmInView";
import BfcmRace from "./BfcmRace";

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

/** Two giant figures side by side, counting up on scroll. */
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
              <dt className="bfcm-split__num">
                <BfcmCountUp value={s.value} />
              </dt>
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

/** The headline finding as a race; the visitor switches between periods. */
export function BfcmGap({ gap }: { gap: typeof BFCM.gap }) {
  return (
    <section className="bfcm-gap" data-analytics-location="bfcm_gap">
      <div className="bfcm-wrap">
        <p className="text-eyebrow bfcm-gap__eyebrow">{gap.eyebrow}</p>
        <div className="bfcm-gap__head">
          <h2 className="bfcm-h2">{gap.heading}</h2>
          <p className="text-body-lg">{gap.body}</p>
        </div>
        <BfcmRace periods={gap.periods} label={gap.eyebrow} />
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

/** Bar heights per percentage point, as a share of the plot height. */
const PLOT_MAX = 26;

/**
 * Teaser chart: two real bars, then a locked one that fills the plot. The
 * locked bar's height is fixed in CSS and carries no information.
 */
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
              <li key={b.label} className="bfcm-days__col">
                <span className="bfcm-days__bar" style={{ height: `${(b.value / PLOT_MAX) * 100}%` }}>
                  <span className="bfcm-days__num">{b.value}%</span>
                </span>
                <span className="bfcm-days__label">{b.label}</span>
              </li>
            ))}
            <li className="bfcm-days__col">
              <PeakDownloadButton
                trigger="second_carrier_lock"
                variant="unstyled"
                className="bfcm-days__bar bfcm-days__bar--locked"
                unlockedLabel={data.unlockedLabel}
                aria-label={`${data.lockedLabel}: ${data.lockLabel.toLowerCase()} the figure in the report`}
              >
                <span className="bfcm-days__question">{data.lockedQuestion}</span>
                <span className="bfcm-lock">
                  <Lock aria-hidden /> {data.lockLabel}
                </span>
              </PeakDownloadButton>
              <span className="bfcm-days__label">{data.lockedLabel}</span>
            </li>
          </ul>
        </BfcmInView>
        <p className="text-caption bfcm-second__foot">{data.footnote}</p>
      </div>
    </section>
  );
}

export function BfcmPlaybook({ playbook }: { playbook: typeof BFCM.playbook }) {
  return (
    <section className="bfcm-playbook" data-analytics-location="bfcm_playbook">
      <div className="bfcm-wrap">
        <h2 className="bfcm-h2">{playbook.h2}</h2>
      </div>
      <ol className="bfcm-wrap bfcm-moves">
        <li className="bfcm-move bfcm-move--open">
          <span className="bfcm-move__num" aria-hidden>
            1
          </span>
          <p className="bfcm-move__title">{playbook.open.title}</p>
          <p className="text-body-lg">{playbook.open.why}</p>
        </li>
        {playbook.locked.map((topic, i) => (
          <li key={topic} className="bfcm-move">
            <span className="bfcm-move__num" aria-hidden>
              {i + 2}
            </span>
            <p className="bfcm-move__title">{topic}</p>
            {/* Covers the whole card (::after). The blurred bars are blank: there is
                no text here to recover. */}
            <PeakDownloadButton
              trigger="playbook_lock"
              cardId={`move-${i + 2}`}
              variant="unstyled"
              className="bfcm-move__gate"
              unlockedLabel={playbook.unlockedLabel}
              aria-label={`Move ${i + 2}, ${topic}: ${playbook.lockLabel}`}
            >
              <span className="bfcm-move__blur" aria-hidden>
                <span />
                <span />
                <span />
                <span />
              </span>
              <span className="bfcm-move__lock" aria-hidden>
                <Lock />
              </span>
            </PeakDownloadButton>
          </li>
        ))}
      </ol>
    </section>
  );
}

type DownloadProps = {
  download: typeof BFCM.download;
  inside: readonly string[];
  insideHeading: string;
  buttonLabel: string;
  coverSrc: string;
  coverAlt: string;
};

/** The main call to action, on its own light ground between two navy sections. */
export function BfcmDownload({ download, inside, insideHeading, buttonLabel, coverSrc, coverAlt }: DownloadProps) {
  return (
    <section className="bfcm-download" data-analytics-location="bfcm_download">
      <div className="bfcm-wrap bfcm-download__grid">
        <div className="bfcm-download__cover">
          <Image src={coverSrc} alt={coverAlt} width={720} height={509} quality={90} sizes="(min-width: 1024px) 640px, 90vw" />
        </div>
        <div>
          <h2 className="bfcm-h2">{download.h2}</h2>
          <p className="text-body-lg bfcm-download__body">{download.body}</p>
          <p className="text-eyebrow bfcm-download__eyebrow">{insideHeading}</p>
          <ul className="bfcm-download__list">
            {inside.map((line) => (
              <li key={line}>
                <Check aria-hidden /> {line}
              </li>
            ))}
          </ul>
          <PeakDownloadButton
            trigger="download_section"
            variant="unstyled"
            className="bfcm-btn bfcm-btn--main"
            data-peak-hide-sticky="true"
          >
            {buttonLabel} <Download aria-hidden />
          </PeakDownloadButton>
          <p className="text-body-sm bfcm-download__note">{download.note}</p>
        </div>
      </div>
    </section>
  );
}

type TalkProps = { talk: typeof BFCM.talk; couriers: { id: string; name: string; logo?: string }[] };

/** Second carrier pitch: copy on the left, the courier network on the right. */
export function BfcmTalk({ talk, couriers }: TalkProps) {
  const linkText = "Get Support in Connexx";
  const [before, after] = talk.customerLink.split(linkText);
  return (
    <section className="bfcm-talk" data-analytics-location="bfcm_talk">
      <div className="bfcm-wrap bfcm-talk__grid">
        <div>
          <h2 className="bfcm-h2">{talk.h2}</h2>
          <p className="text-body-lg bfcm-talk__body">
            {talk.body.replace("{courierCount}", String(couriers.length))}
          </p>
          <Link href="/contact?source=bfcm" className="bfcm-btn">
            {talk.button} <ArrowRight aria-hidden />
          </Link>
          <p className="text-body-sm bfcm-talk__support">
            {before}
            <a href={CONNEXX_SUPPORT_URL} target="_blank" rel="noopener noreferrer">
              {linkText}
            </a>
            {after}
          </p>
        </div>
        <ul className="bfcm-talk__logos" aria-label="Couriers on Connexx">
          {couriers.map((c) => (
            <li key={c.id}>
              {c.logo ? <Image src={c.logo} alt={c.name} width={256} height={256} sizes="(min-width: 1024px) 128px, 22vw" /> : <span>{c.name}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
