import { useCallback, useEffect, useState } from "react";
import { MQ } from "../lib/media";
import { lockBodyScroll } from "./lockBodyScroll";

export const useNavMenu = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

  // The burger menu only exists below the desktop breakpoint.
  useEffect(() => {
    const mq = window.matchMedia(MQ.desktop);
    const onChange = () => mq.matches && setMenuOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("nav-open", menuOpen);
    if (!menuOpen) return undefined;

    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    const unlock = window.matchMedia(MQ.mobile).matches
      ? lockBodyScroll()
      : undefined;

    return () => {
      window.removeEventListener("keydown", onKey);
      unlock?.();
      document.documentElement.classList.remove("nav-open");
    };
  }, [menuOpen]);

  return { menuOpen, closeMenu, toggleMenu };
};
