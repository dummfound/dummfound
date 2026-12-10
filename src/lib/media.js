import { useCallback, useSyncExternalStore } from "react";

export const MQ = {
  desktop: "(min-width: 769px)",
  mobile: "(max-width: 768px)",
  fineHover: "(hover: hover) and (pointer: fine)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
};

export const prefersReducedMotion = () =>
  window.matchMedia(MQ.reducedMotion).matches;

export const useMediaQuery = (query) => {
  const subscribe = useCallback(
    (notify) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
  );
};

/** Resolves any CSS length (100lvh, var(--x), calc(...)) to pixels. */
export const measurePx = (cssLength) => {
  const probe = document.createElement("div");
  probe.style.cssText = `position:fixed;left:0;top:0;height:${cssLength};visibility:hidden;pointer-events:none`;
  document.documentElement.append(probe);
  const px = probe.getBoundingClientRect().height;
  probe.remove();
  return px;
};
