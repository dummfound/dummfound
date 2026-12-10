import { measurePx } from "./media";

const IOS_BUFFER_PX = 64;

const isAppleTouch =
  /iP(hone|od|ad)/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/**
 * Publishes --app-vh: the tallest viewport seen so far, so full-screen blocks
 * don't jump when mobile browser chrome shows/hides. iOS Safari undershoots
 * even 100lvh (toolbar / Liquid Glass), hence screen.height and a buffer.
 */
export const trackAppHeight = () => {
  const root = document.documentElement;
  let tallest = 0;

  const sync = ({ reset = false } = {}) => {
    if (reset) tallest = 0;
    tallest = Math.round(
      Math.max(
        tallest,
        measurePx("100lvh") || measurePx("100vh"),
        window.visualViewport?.height ?? 0,
        window.innerHeight,
        root.clientHeight,
        isAppleTouch ? window.screen.height : 0,
      ),
    );
    if (tallest > 0) {
      const buffer = isAppleTouch ? IOS_BUFFER_PX : 0;
      root.style.setProperty("--app-vh", `${tallest + buffer}px`);
    }
  };

  sync();
  window.addEventListener("resize", () => sync());
  window.visualViewport?.addEventListener("resize", () => sync());
  window.addEventListener("orientationchange", () =>
    setTimeout(() => sync({ reset: true }), 250),
  );
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") sync();
  });
};
