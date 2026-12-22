"use client";

import { useEffect, useRef } from "react";

const DURATION = 1600;

/**
 * Counts a figure such as "£4.12bn" or "−6.4%" up from zero when it scrolls
 * into view. The server sends the finished figure, which is also what screen
 * readers, reduced motion and visitors already past it get.
 */
export default function BfcmCountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const match = value.match(/^(\D*)(\d+(?:\.(\d+))?)(.*)$/);
    if (!el || !match || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    const [, prefix, digits, decimals = "", suffix] = match;
    const target = Number(digits);
    const show = (n: number) => {
      el.textContent = `${prefix}${n.toFixed(decimals.length)}${suffix}`;
    };
    let frame = 0;
    show(0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        let start: number | undefined;
        const tick = (now: number) => {
          start ??= now;
          const t = Math.min((now - start) / DURATION, 1);
          show(target * (1 - (1 - t) ** 4));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden>
        {value}
      </span>
    </>
  );
}
