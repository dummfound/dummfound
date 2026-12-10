import { getLenis, pauseLenis, resumeLenis, scrollTo } from "./useLenis";

/** Applies inline styles and returns a function that restores the old values. */
const setStyles = (el, styles) => {
  const previous = Object.fromEntries(
    Object.keys(styles).map((key) => [key, el.style[key]]),
  );
  Object.assign(el.style, styles);
  return () => Object.assign(el.style, previous);
};

/**
 * iOS Safari ignores overflow:hidden on <body> and keeps rubber-banding, so the
 * page is pinned with position:fixed and the scroll offset restored on release.
 * Returns the unlock function.
 */
export const lockBodyScroll = () => {
  const scrollY = getLenis()?.scroll ?? window.scrollY;

  pauseLenis();
  const restoreHtml = setStyles(document.documentElement, {
    overflow: "hidden",
    overscrollBehavior: "none",
  });
  const restoreBody = setStyles(document.body, {
    overflow: "hidden",
    position: "fixed",
    top: `-${scrollY}px`,
    left: "0",
    right: "0",
    width: "100%",
  });

  return () => {
    restoreBody();
    restoreHtml();
    resumeLenis();
    scrollTo(scrollY, { immediate: true });
  };
};
