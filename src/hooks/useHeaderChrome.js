import { useEffect, useRef, useState } from "react";
import { gsap } from "../lib/gsap";
import { MQ, prefersReducedMotion } from "../lib/media";

const SOLID_AT = 24;
/** Hysteresis: expand at/near the top, compact only after scrolling past COMPACT_AT. */
const EXPAND_AT = 20;
const COMPACT_AT = 56;
const DIRECTION_DELTA = 8;
const COMPACT_SECONDS = 0.4;

/** iOS rubber-band can report tiny negatives */
const readScrollY = () => Math.max(0, window.scrollY);

/**
 * Scroll-driven header state: `scrolled` (solid background) and `compact`
 * (small bar: shown when scrolling down, hidden when scrolling up).
 * Section routes (/about, /gigs…) land below the fold, so they start compact —
 * the scroll offset then matches the shrunk bar height.
 */
export const useScrollChrome = (pathname) => {
  const onSectionRoute = pathname !== "/";
  const [scrolled, setScrolled] = useState(onSectionRoute);
  const [compact, setCompact] = useState(onSectionRoute);
  const [seenPath, setSeenPath] = useState(pathname);

  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (onSectionRoute) {
      setScrolled(true);
      setCompact(true);
    } else {
      setScrolled(false);
      setCompact(false);
    }
  }

  useEffect(() => {
    const sectionRoute = pathname !== "/";
    let prevY = readScrollY();
    let frame = 0;

    const sync = () => {
      frame = 0;
      const y = readScrollY();
      setScrolled(y > SOLID_AT);

      // iOS momentum skips intermediate scroll events — force expand by position.
      if (y <= EXPAND_AT) setCompact(false);
      else if (y >= COMPACT_AT && y > prevY + DIRECTION_DELTA) setCompact(true);
      else if (y < prevY - DIRECTION_DELTA) setCompact(false);

      prevY = y;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(sync);
    };
    // iOS: final position after inertia / URL-bar chrome show-hide
    const onSettle = () => {
      cancelAnimationFrame(frame);
      sync();
    };

    const vv = window.visualViewport;
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchend", onSettle, { passive: true });
    window.addEventListener("scrollend", onSettle, { passive: true });
    vv?.addEventListener("resize", onSettle);
    vv?.addEventListener("scroll", onSettle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchend", onSettle);
      window.removeEventListener("scrollend", onSettle);
      vv?.removeEventListener("resize", onSettle);
      vv?.removeEventListener("scroll", onSettle);
    };
  }, [pathname]);

  return { scrolled, compact };
};

const cssVar = (style, name, fallback) =>
  style.getPropertyValue(name).trim() || fallback;

/**
 * Tweens the header between full and compact size. Sizes come from the CSS
 * custom properties; elements are found by [data-chrome="bar|badge|ctrl|trail|radio"].
 */
export const useCompactChrome = (headerRef, compact) => {
  const firstRun = useRef(true); // the initial pose is applied without animation

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return undefined;

    const root = getComputedStyle(document.documentElement);
    const desktop = window.matchMedia(MQ.desktop).matches;
    const fullH = cssVar(root, "--chrome-h", "4.25rem");
    const compactH = cssVar(root, "--chrome-h-compact", "2.125rem");
    const ctrl = cssVar(root, "--chrome-ctrl", "2.375rem");
    const ctrlCompact = cssVar(root, "--chrome-ctrl-compact", "1.375rem");
    const inset = cssVar(root, "--chrome-inset", "1.25rem");

    const full = {
      bar: {
        height: fullH,
        minHeight: fullH,
        fontSize: "clamp(0.95rem, 1.35vw, 1.15rem)",
      },
      badge: {
        width: ctrl,
        height: ctrl,
        fontSize: "0.72em",
        borderWidth: "1.5px",
      },
      ctrl: { height: ctrl },
      radio: { width: ctrl, height: ctrl },
      trail: { height: ctrl },
      header: {
        paddingTop: desktop ? inset : 0,
        paddingBottom: desktop ? inset : 0,
      },
    };
    const shrunk = {
      bar: {
        height: compactH,
        minHeight: compactH,
        fontSize: "clamp(0.72rem, 1vw, 0.82rem)",
      },
      badge: {
        width: ctrlCompact,
        height: ctrlCompact,
        fontSize: "0.72em",
        borderWidth: "1px",
      },
      ctrl: { height: ctrlCompact },
      radio: { width: ctrlCompact, height: ctrlCompact },
      trail: { height: ctrlCompact },
      header: {
        paddingTop: desktop ? "0.25rem" : 0,
        paddingBottom: desktop ? "0.25rem" : 0,
      },
    };

    const immediate = firstRun.current || prefersReducedMotion();
    firstRun.current = false;
    const tl = gsap.timeline({
      defaults: {
        duration: immediate ? 0 : COMPACT_SECONDS,
        ease: "pk",
        overwrite: "auto",
      },
    });
    Object.entries(compact ? shrunk : full).forEach(([name, vars]) => {
      if (name === "header") {
        if (desktop) tl.to(header, vars, 0);
        return;
      }
      const targets = header.querySelectorAll(`[data-chrome="${name}"]`);
      if (targets.length) tl.to(targets, vars, 0);
    });

    return () => tl.kill();
  }, [headerRef, compact]);
};
