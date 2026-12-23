"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import IntegrationLogo from "@/components/ui/IntegrationLogo";
import NavPromoCard from "./NavPromoCard";
import NavStoriesCard from "./NavStoriesCard";
import { NAV_MENUS, type NavGroup, type NavItem, type NavMenu } from "./nav-menus";

type Props = {
  id: string;
  menu: NavMenu | null;
  open: boolean;
  labelledBy?: string;
  onLinkClick: () => void;
  /** Shift+Tab from the panel's first control returns to the open trigger. */
  onEscapeToTrigger: () => void;
  onBlurOutside: (next: Element | null) => void;
};

/**
 * The one shared mega-menu panel: a pill-width white surface under the nav
 * with a left rail of selectable groups, a middle item grid and a right promo
 * card. The panel's own enter/exit is the `.nav-dropdown` transition.
 *
 * ALL menus stay mounted, stacked in one grid cell, and only the current one
 * is visible. That keeps the panel one constant height across every trigger
 * (the tallest menu) and makes a switch a plain crossfade. Mounting only the
 * open menu made the panel show the previous menu's height for a frame, flash
 * a scrollbar (which re-flowed the content 15px), and replay a staggered
 * entrance from blank on every trigger.
 *
 * The `before:` hover bridge lives on this NON-clipping root; the clipping /
 * scrolling wrapper sits one level inside, otherwise the 8px gap between the
 * pill and the panel becomes a dead zone that closes the menu.
 */
export default function MegaPanel({
  id,
  menu,
  open,
  labelledBy,
  onLinkClick,
  onEscapeToTrigger,
  onBlurOutside,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // The panel glides between content heights when a rail group changes the
  // tallest menu. Measured from the stacked bodies; the height transition is
  // only armed once the panel has finished opening ("settled").
  const [bodyHeight, setBodyHeight] = useState<number | null>(null);
  const [settled, setSettled] = useState(false);
  // Scrolling is only switched on when the content really is taller than the
  // viewport allows. A permanent `overflow-y: auto` flashed a scrollbar during
  // every height change.
  const [scrollable, setScrollable] = useState(false);

  const measure = useCallback(() => {
    const el = bodyRef.current;
    const wrap = sizeRef.current;
    if (!el || !wrap) return;
    const h = el.offsetHeight;
    setBodyHeight(h);
    const max = parseFloat(getComputedStyle(wrap).maxHeight);
    setScrollable(Number.isFinite(max) && h > max + 1);
  }, []);

  useEffect(() => {
    const el = bodyRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => setSettled(true), 240);
    return () => {
      window.clearTimeout(t);
      setSettled(false);
    };
  }, [open]);

  return (
    <div
      id={id}
      ref={rootRef}
      role="region"
      aria-labelledby={labelledBy}
      data-open={open || undefined}
      data-nav-menu={menu?.id}
      // The hairline is an `after:` overlay ring rather than a real border: a
      // border sat OUTSIDE the clipping wrapper, so the navy Resources promo
      // card showed a light rim plus a white sliver at the two rounded corners
      // (16px clip inside a 15px padding-box curve). The overlay paints over
      // the content, so it is invisible on navy and unchanged on white.
      className="nav-dropdown hidden lg:block absolute left-0 right-0 top-full mt-2 rounded-2xl bg-white shadow-2xl before:absolute before:-top-2 before:left-0 before:right-0 before:h-2 before:content-[''] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-border after:content-['']"
      onClick={(e) => {
        // Close when any link inside is clicked — covers query-string-only
        // navigations where usePathname() doesn't change.
        if ((e.target as HTMLElement).closest("a")) onLinkClick();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab" || !e.shiftKey) return;
        const first = rootRef.current
          ?.querySelector("[data-current]")
          ?.querySelector<HTMLElement>('button[tabindex="0"], a[href], button:not([tabindex="-1"])');
        if (first && e.target === first) {
          e.preventDefault();
          onEscapeToTrigger();
        }
      }}
      onBlur={(e) => onBlurOutside(e.relatedTarget as Element | null)}
    >
      <div
        ref={sizeRef}
        className="nav-panel-size rounded-[inherit] max-h-[calc(100vh-var(--nav-h)-1.5rem)]"
        data-settled={(open && settled) || undefined}
        data-scroll={scrollable || undefined}
        style={bodyHeight ? { height: bodyHeight } : undefined}
      >
        <div ref={bodyRef} className="grid">
          {NAV_MENUS.map((m) => {
            const current = m.id === menu?.id;
            return (
              <div
                key={m.id}
                className="nav-panel-body col-start-1 row-start-1 flex min-w-0"
                data-current={current || undefined}
                inert={!current}
                aria-hidden={!current}
              >
                <MegaPanelBody menu={m} current={current && open} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MegaPanelBody({ menu, current }: { menu: NavMenu; current: boolean }) {
  const rail = menu.rail;
  const [activeGroupId, setActiveGroupId] = useState(rail?.defaultGroupId ?? "");
  // Back to the default rail group once this menu is out of view (after the
  // fade-out, so the change is never seen), ready for the next open.
  const defaultGroupId = rail?.defaultGroupId;
  useEffect(() => {
    if (current || !defaultGroupId) return;
    const t = window.setTimeout(() => setActiveGroupId(defaultGroupId), 220);
    return () => window.clearTimeout(t);
  }, [current, defaultGroupId]);
  const activeGroup = rail?.groups.find((g) => g.id === activeGroupId) ?? rail?.groups[0];

  const items: NavItem[] = rail ? (activeGroup?.items ?? []) : (menu.items ?? []);
  const footerLink = rail ? activeGroup?.footerLink : menu.footerLink;
  const eyebrow = rail ? (activeGroup?.title ?? "") : menu.label;
  const columns = rail ? 2 : (menu.columns ?? 2);
  const compact = Boolean(rail && activeGroup?.compact);
  const gridId = `nav-group-${menu.id}-${activeGroup?.id ?? "all"}`;
  const tabId = (g: NavGroup) => `nav-tab-${menu.id}-${g.id}`;

  return (
    <div className="flex min-w-0 flex-1 items-stretch">
      {rail && activeGroup && (
        <NavRail
          eyebrow={rail.eyebrow}
          groups={rail.groups}
          activeId={activeGroup.id}
          onChange={setActiveGroupId}
          tabId={tabId}
          panelId={gridId}
        />
      )}

      <div
        key={activeGroup?.id ?? "all"}
        className="nav-panel-rise flex-1 min-w-0 p-6"
        {...(rail && activeGroup
          ? { role: "tabpanel", id: gridId, "aria-labelledby": tabId(activeGroup) }
          : {})}
        data-nav-group={activeGroup?.id}
      >
        {/* No visible eyebrow (user-directed): the group name lives on the grid
            as an accessible label only. */}
        <ul
          aria-label={eyebrow}
          className={
            compact
              ? "grid grid-cols-3 gap-x-4 gap-y-0.5"
              : `grid gap-x-6 gap-y-4 ${columns === 3 ? "grid-cols-3" : "grid-cols-2"}`
          }
        >
          {items.map((item, i) => {
            const Icon = item.icon;
            // Soft staggered entrance; capped so long lists (carriers) don't drag.
            const stagger = { "--i": Math.min(i, 8) } as CSSProperties;
            if (compact) {
              return (
                <li key={item.href} className="nav-item-in" style={stagger}>
                  <Link
                    href={item.href}
                    className="group -mx-2 flex min-h-[40px] items-center gap-2.5 rounded-lg px-2 hover:bg-bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {item.logo && <IntegrationLogo name={item.name} logo={item.logo} size="xs" />}
                    <span className="text-sm font-medium text-text-primary transition-colors group-hover:text-accent">
                      {item.name}
                    </span>
                  </Link>
                </li>
              );
            }
            return (
              <li key={item.href} className="nav-item-in" style={stagger}>
                {!rail && item.image ? (
                  <Link
                    href={item.href}
                    className="group relative block aspect-square overflow-hidden rounded-xl bg-bg-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      // The card is square but the photos are landscape (3:2–16:9),
                      // so object-cover renders them ~1.8× the card width (~300px
                      // card → ~540px image). Size for the rendered image, not the
                      // card, or retina screens get an upscaled, blurry rendition.
                      sizes="600px"
                      quality={90}
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />
                    <span className="absolute inset-x-0 bottom-0 p-4">
                      {Icon && (
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white backdrop-blur-sm">
                          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                        </span>
                      )}
                      <span className="mt-2 block text-heading-sm text-white">{item.name}</span>
                    </span>
                  </Link>
                ) : (
                <Link
                  href={item.href}
                  className={
                    rail
                      ? "nav-item-link group block rounded-xl -m-3 p-3 hover:bg-bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      : "nav-rail-tab group flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-border bg-white p-4 text-center hover:border-accent/40 hover:bg-accent-light/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  }
                >
                  <span className={rail ? "flex items-center gap-2.5" : "flex flex-col items-center gap-3"}>
                    {Icon ? (
                      <span
                        className={`flex shrink-0 items-center justify-center rounded-lg bg-accent-light text-accent transition-transform group-hover:scale-105 ${rail ? "h-10 w-10" : "h-12 w-12"}`}
                      >
                        <Icon className={rail ? "h-5 w-5" : "h-6 w-6"} strokeWidth={1.75} aria-hidden />
                      </span>
                    ) : (
                      item.logo && <IntegrationLogo name={item.name} logo={item.logo} size="xs" />
                    )}
                    <span className="text-heading-sm text-text-primary transition-colors group-hover:text-accent">
                      {item.name}
                    </span>
                  </span>
                  {item.logos ? (
                    <span className="mt-2.5 flex flex-wrap items-center gap-2">
                      {item.logos.map((l) => (
                        <span key={l.name} title={l.name} className="nav-logo-tile block h-12 w-12 overflow-hidden rounded-md ring-1 ring-black/5">
                          <IntegrationLogo name={l.name} logo={l.logo} size="fill" fit="cover" />
                        </span>
                      ))}
                    </span>
                  ) : (
                    item.desc && (
                      <span
                        className="mt-1 block text-body-sm text-text-secondary line-clamp-3"
                      >
                        {item.desc}
                      </span>
                    )
                  )}
                </Link>
                )}
              </li>
            );
          })}
        </ul>
        {menu.proofLogos ? (
          <div className="nav-item-in mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5" style={{ "--i": Math.min(items.length, 8) } as CSSProperties}>
            <div className="flex flex-wrap items-center gap-2">
              {menu.proofLogos.map((l) => (
                <div key={l.name} title={l.name} className="nav-logo-tile block h-12 w-12 overflow-hidden rounded-md ring-1 ring-black/5">
                  <IntegrationLogo name={l.name} logo={l.logo} size="fill" fit="cover" />
                </div>
              ))}
            </div>
            {footerLink && (
              <Link
                href={footerLink.href}
                className="nav-footer-link link-underline shrink-0 text-sm font-medium text-accent gap-1"
              >
                {footerLink.label} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
          </div>
        ) : (
          footerLink && (
            <Link
              href={footerLink.href}
              className="nav-item-in nav-footer-link link-underline mt-6 text-sm font-medium text-accent gap-1"
              style={{ "--i": Math.min(items.length, 8) } as CSSProperties}
            >
              {footerLink.label} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )
        )}
      </div>

      <div className="w-[320px] xl:w-[360px] shrink-0">
        {menu.stories ? (
          <NavStoriesCard stories={menu.stories} active={current} />
        ) : (
          menu.promo && <NavPromoCard promo={menu.promo} />
        )}
      </div>
    </div>
  );
}

type RailProps = {
  eyebrow: string;
  groups: NavGroup[];
  activeId: string;
  onChange: (id: string) => void;
  tabId: (g: NavGroup) => string;
  panelId: string;
};

function NavRail({ eyebrow, groups, activeId, onChange, tabId, panelId }: RailProps) {
  const hoverTimer = useRef<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number) => {
    const g = groups[i];
    if (!g) return;
    onChange(g.id);
    tabRefs.current[i]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = groups.findIndex((g) => g.id === activeId);
    if (e.key === "ArrowDown") select((cur + 1) % groups.length);
    else if (e.key === "ArrowUp") select((cur - 1 + groups.length) % groups.length);
    else if (e.key === "Home") select(0);
    else if (e.key === "End") select(groups.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div className="nav-panel-rise w-[240px] xl:w-[280px] shrink-0 border-r border-border px-4 py-6 xl:px-5">
      {/* The rail eyebrow is an accessible name only; nothing visible sits
          above the tabs, so py-6 lines the first tab up with the grid. */}
      <div role="tablist" aria-orientation="vertical" aria-label={eyebrow} onKeyDown={onKeyDown} className="space-y-1">
        {groups.map((g, i) => {
          const selected = g.id === activeId;
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={tabId(g)}
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              className={`nav-rail-tab flex w-full items-center gap-3 rounded-xl border p-3 xl:p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                selected
                  ? "border-border bg-white shadow-sm text-text-primary"
                  : "border-transparent text-text-tertiary opacity-70 hover:opacity-100 hover:bg-bg-secondary/60"
              }`}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                hoverTimer.current = window.setTimeout(() => onChange(g.id), 80);
              }}
              onPointerLeave={() => {
                if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
              }}
              onClick={() => {
                if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
                onChange(g.id);
              }}
            >
              {/* Logo teal (the button fill), not the cobalt link accent — user-directed. */}
              <Icon className={`nav-rail-icon h-9 w-9 shrink-0 text-button ${selected ? "scale-100" : "scale-95"}`} strokeWidth={1.5} aria-hidden />
              <span className={`min-w-0 block text-heading-sm ${selected ? "text-text-primary" : ""}`}>
                {g.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
