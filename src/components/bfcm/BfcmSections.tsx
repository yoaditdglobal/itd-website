import { Lock } from "lucide-react";
import PeakDownloadButton from "@/components/peak/PeakDownloadButton";
import type { BFCM } from "@/lib/bfcm-config";

/**
 * Server-rendered data sections for /bfcm. Locked items receive a label and
 * nothing else, so there is no hidden figure to find in the HTML.
 */

/** Tallest value the gap chart can show (single-carrier = 100). */
const GAP_MAX = 140;

export function BfcmGap({ gap }: { gap: typeof BFCM.gap }) {
  return (
    <div className="bfcm-panel bfcm-panel--navy">
      <div className="bfcm-panel__copy">
        <p className="text-eyebrow bfcm-panel__eyebrow">{gap.eyebrow}</p>
        <h3 className="text-display-md mt-3">{gap.heading}</h3>
        <p className="text-body-lg bfcm-panel__body">{gap.body}</p>
        <div className="mt-6">
          <PeakDownloadButton trigger="gap_link" variant="inline">
            {gap.link}
          </PeakDownloadButton>
        </div>
        <p className="text-caption bfcm-panel__foot">{gap.footnote}</p>
      </div>
      <div
        className="bfcm-chart"
        role="img"
        aria-label={gap.periods
          .map((p) => `${p.label}: multi-carrier shippers kept ${p.lead}% more volume than single-carrier shippers.`)
          .join(" ")}
      >
        {gap.periods.map((p) => (
          <div key={p.label} className="bfcm-chart__group" aria-hidden>
            <div className="bfcm-chart__bars">
              <div className="bfcm-chart__col">
                <div className="bfcm-chart__bar bfcm-chart__bar--single" style={{ height: `${(100 / GAP_MAX) * 100}%` }} />
              </div>
              <div className="bfcm-chart__col">
                <span className="bfcm-chart__lead">+{p.lead}%</span>
                <div className="bfcm-chart__bar bfcm-chart__bar--lead" style={{ height: `${(p.lead / GAP_MAX) * 100}%` }} />
                <div className="bfcm-chart__bar bfcm-chart__bar--multi" style={{ height: `${(100 / GAP_MAX) * 100}%` }} />
              </div>
            </div>
            <div className="bfcm-chart__keys text-caption">
              <span>One carrier</span>
              <span>Two or more</span>
            </div>
            <p className="text-label bfcm-chart__label">{p.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Not the report's scale: the locked bar must not hint at the real value. */
const SECOND_MAX = 30;

export function BfcmSecondCarrier({ data }: { data: typeof BFCM.secondCarrier }) {
  return (
    <div className="bfcm-panel bfcm-panel--yellow">
      <div className="bfcm-panel__copy">
        <p className="text-eyebrow bfcm-panel__eyebrow">{data.eyebrow}</p>
        <h3 className="text-display-md mt-3">{data.heading}</h3>
        <p className="text-body-lg bfcm-panel__body">{data.body}</p>
        <p className="text-caption bfcm-panel__foot">{data.footnote}</p>
      </div>
      <ul className="bfcm-days">
        {data.bars.map((b) => (
          <li key={b.label} className="bfcm-days__item">
            <div className="bfcm-days__plot">
              <span className="text-stat-lg">{b.value}%</span>
              <div className="bfcm-days__bar" style={{ height: `${(b.value / SECOND_MAX) * 100}%` }} aria-hidden />
            </div>
            <span className="text-label">{b.label}</span>
          </li>
        ))}
        <li className="bfcm-days__item">
          <div className="bfcm-days__plot">
            <div className="bfcm-days__bar bfcm-days__bar--locked" aria-hidden />
            <PeakDownloadButton
              trigger="second_carrier_lock"
              variant="unstyled"
              className="bfcm-lock bfcm-days__lock"
              aria-label={`${data.lockedLabel}: ${data.lockLabel}`}
            >
              <Lock aria-hidden /> {data.lockLabel}
            </PeakDownloadButton>
          </div>
          <span className="text-label">{data.lockedLabel}</span>
        </li>
      </ul>
    </div>
  );
}

export function BfcmPlaybook({ playbook }: { playbook: typeof BFCM.playbook }) {
  return (
    <ol className="bfcm-moves">
      <li className="bfcm-move bfcm-move--open">
        <span className="bfcm-move__num" aria-hidden>
          1
        </span>
        <p className="text-heading-lg">{playbook.open.title}</p>
        <p className="text-body-sm bfcm-move__why">{playbook.open.why}</p>
      </li>
      {playbook.locked.map((topic, i) => (
        <li key={topic} className="bfcm-move bfcm-move--locked">
          <span className="bfcm-move__num" aria-hidden>
            {i + 2}
          </span>
          <p className="text-heading-lg">{topic}</p>
          <div className="bfcm-move__skeleton" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <PeakDownloadButton
            trigger="playbook_lock"
            cardId={`move-${i + 2}`}
            variant="unstyled"
            className="bfcm-lock"
            aria-label={`Move ${i + 2}, ${topic}: ${playbook.lockLabel}`}
          >
            <Lock aria-hidden /> {playbook.lockLabel}
          </PeakDownloadButton>
        </li>
      ))}
    </ol>
  );
}
