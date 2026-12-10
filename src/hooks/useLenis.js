import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "../lib/gsap";
import { MQ, prefersReducedMotion } from "../lib/media";

let lenis = null;
let pauseCount = 0;

export const getLenis = () => lenis;

/** Programmatic scroll: through Lenis when active, native otherwise. */
export const scrollTo = (top, { immediate = false } = {}) => {
  if (lenis) {
    lenis.scrollTo(top, { immediate, force: true, programmatic: true });
  } else {
    window.scrollTo({ top, behavior: immediate ? "auto" : "smooth" });
  }
};

/** Pause Lenis while overlays lock the page (menu / radio). Nested-safe. */
export const pauseLenis = () => {
  pauseCount += 1;
  lenis?.stop();
};

export const resumeLenis = () => {
  pauseCount = Math.max(0, pauseCount - 1);
  if (pauseCount === 0) lenis?.start();
};

/** Touch devices keep native inertia — Lenis only runs with a mouse/trackpad. */
const wantsSmoothScroll = () =>
  !prefersReducedMotion() && window.matchMedia(MQ.fineHover).matches;

/** Document-level Lenis driven by the GSAP ticker. */
export const useLenis = () => {
  useEffect(() => {
    if (!wantsSmoothScroll()) {
      const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(frame);
    }

    const instance = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      // Nested overflow:auto panels keep native scroll
      prevent: (node) => node?.closest?.("[data-lenis-prevent]") != null,
    });
    lenis = instance;
    pauseCount = 0;

    const onScroll = () => ScrollTrigger.update();
    const tick = (time) => instance.raf(time * 1000);
    const onResize = () => {
      instance.resize();
      ScrollTrigger.refresh();
    };

    instance.on("scroll", onScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener("resize", onResize);
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      gsap.ticker.remove(tick);
      instance.off("scroll", onScroll);
      instance.destroy();
      if (lenis === instance) lenis = null;
      pauseCount = 0;
      ScrollTrigger.refresh();
    };
  }, []);
};
