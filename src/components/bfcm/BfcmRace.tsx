"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Package } from "lucide-react";
import type { BFCM } from "@/lib/bfcm-config";

type Props = { periods: typeof BFCM.gap.periods; label: string };

/** Pause on the first period before the lead stretches to the last one. */
const HOLD_MS = 1700;

/**
 * Two bars and a period switch. Bar widths and the counting figure are driven
 * by --lead in bfcm.css. Server output shows the last period (the headline
 * finding); when motion is allowed the chart rewinds off screen and plays
 * first → last as it scrolls in, until the visitor takes over.
 */
export default function BfcmRace({ periods, label }: Props) {
  const last = periods.length - 1;
  const [active, setActive] = useState(last);
  const [anim, setAnim] = useState<"armed" | "go">();
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let armed = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!armed) {
          // Already on screen, or scrolled past: leave the finished state alone.
          if (entry.boundingClientRect.top < window.innerHeight) return io.disconnect();
          armed = true;
          setAnim("armed");
          setActive(0);
        } else if (entry.isIntersecting) {
          io.disconnect();
          setAnim("go");
          timer.current = window.setTimeout(() => setActive(last), HOLD_MS);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer.current);
    };
  }, [last]);

  const choose = (i: number) => {
    window.clearTimeout(timer.current);
    setActive(i);
  };

  const first = periods[0];
  const style = {
    "--lead": periods[active].lead,
    "--lead-count": periods[active].lead,
    "--first-lead": first.lead,
    "--max-lead": Math.max(...periods.map((p) => p.lead)),
  } as CSSProperties;

  return (
    <div ref={ref} className="bfcm-race" data-anim={anim} style={style}>
      <ul className="sr-only">
        {periods.map((p) => (
          <li key={p.label}>
            {p.label}: multi-carrier shippers kept {p.lead}% more volume than single-carrier shippers.
          </li>
        ))}
      </ul>

      <div className="bfcm-race__switch" role="group" aria-label={label} data-active={active}>
        <span className="bfcm-race__thumb" aria-hidden />
        {periods.map((p, i) => (
          <button key={p.label} type="button" aria-pressed={i === active} onClick={() => choose(i)}>
            {p.label}
          </button>
        ))}
      </div>

      {/* The bars are a larger pointer target for the switch above. */}
      <div className="bfcm-race__track" aria-hidden onClick={() => choose((active + 1) % periods.length)}>
        <div className="bfcm-race__lane bfcm-race__lane--one">
          <span className="text-label">One carrier</span>
          <Package />
        </div>
        <div className="bfcm-race__lane bfcm-race__lane--two">
          <span className="text-label">Two or more</span>
          <span className="bfcm-race__lead" />
        </div>
        <p className="bfcm-race__marker text-caption" data-shown={active !== 0}>
          +{first.lead}% in {first.label}
        </p>
      </div>
    </div>
  );
}
