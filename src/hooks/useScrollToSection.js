import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { measurePx, prefersReducedMotion } from "../lib/media";
import { getLenis, scrollTo } from "./useLenis";

/** Puts the section's top edge right under the compact header. */
const scrollToSectionEdge = (el, immediate) => {
  const chrome =
    measurePx("var(--chrome-offset-compact)") ||
    measurePx("var(--chrome-offset)");
  // Document height may have changed (e.g. GigPage → Home): re-measure first.
  getLenis()?.resize();
  const y = getLenis()?.scroll ?? window.scrollY;
  scrollTo(Math.max(0, el.getBoundingClientRect().top + y - chrome), {
    immediate,
  });
};

/**
 * Routes like /about are the home page scrolled to #about.
 * `location.state.scrollDelay` lets the nav drawer finish closing first.
 */
export const useScrollToSection = (enabled) => {
  const { pathname, state } = useLocation();
  const delay = state?.scrollDelay ?? 0;

  useLayoutEffect(() => {
    if (!enabled) return undefined;

    const go = () => {
      const immediate = prefersReducedMotion();
      if (pathname === "/") {
        getLenis()?.resize();
        scrollTo(0, { immediate });
        return;
      }
      const el = document.getElementById(pathname.slice(1));
      if (el) scrollToSectionEdge(el, immediate);
    };

    // Wait two frames for layout after the route swap (e.g. /gigs/:slug → /gigs)
    let frame = 0;
    const timer = setTimeout(() => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(go);
      });
    }, delay);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [pathname, enabled, delay]);
};
