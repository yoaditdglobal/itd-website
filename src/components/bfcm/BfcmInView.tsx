"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll trigger for the CSS animations in bfcm.css. Server output is the
 * finished state; on mount an off-screen block is "armed" (hidden start state)
 * and switched to "go" when it scrolls in. Reduced motion never arms. Writes
 * the attribute directly, so there is no re-render.
 */
export default function BfcmInView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.anim = "armed";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.anim = "go";
        io.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.anim;
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
