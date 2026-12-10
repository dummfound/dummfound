import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { TG_APP_HREF } from "../content/social";
import { useLanguage } from "../hooks/LanguageContext";
import { cx } from "../lib/cx";
import { gsap } from "../lib/gsap";
import { MQ, prefersReducedMotion } from "../lib/media";
import { HoverSlideText } from "./HoverSlideText";
import { LangSwitch } from "./LangSwitch";
import styles from "../styles.module.scss";

/** Lets the close animation finish before the route changes. */
const MENU_CLOSE_MS = 480;
const HIDDEN = { visibility: "hidden", pointerEvents: "none" };
const CIRCLE_ORIGIN = "calc(100% - 1.55rem) 1.45rem";

/**
 * Mobile: circular clip-path reveal from the burger button.
 * Desktop: panel slides in from the left. Labels rise out of a mask in both.
 */
const useDrawerTimeline = (open, panelRef, linksRef) => {
  const entryRef = useRef(null); // { tl, reduced } of the active breakpoint
  const wasOpen = useRef(false);

  useEffect(() => {
    const panel = panelRef.current;
    const reduced = prefersReducedMotion();
    const labels = linksRef.current.querySelectorAll("[data-menu-label]");
    const lines = linksRef.current.querySelectorAll("[data-menu-line]");
    const mm = gsap.matchMedia();

    const publish = (tl, clearTargets) => {
      const entry = { tl, reduced };
      entryRef.current = entry;
      return () => {
        tl.kill();
        gsap.set(clearTargets, { clearProps: "all" });
        if (entryRef.current === entry) entryRef.current = null;
      };
    };
    const timeline = (vars) =>
      gsap.timeline({
        paused: true,
        onReverseComplete: () => gsap.set(panel, HIDDEN),
        ...vars,
      });

    mm.add(MQ.mobile, () => {
      gsap.set(panel, {
        display: "flex",
        autoAlpha: 1,
        clipPath: `circle(0% at ${CIRCLE_ORIGIN})`,
        ...HIDDEN,
      });
      gsap.set(labels, { yPercent: 110, x: 0, rotate: 0 });
      gsap.set(lines, { scaleX: 0, transformOrigin: "0% 50%" });

      const tl = timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => {
          gsap.set(labels, { yPercent: 0, x: 0, rotate: 0 });
          gsap.set(lines, { scaleX: 1 });
        },
      });
      tl.set(panel, { visibility: "visible", pointerEvents: "auto" }, 0)
        .to(
          panel,
          { clipPath: `circle(150% at ${CIRCLE_ORIGIN})`, duration: 0.5 },
          0,
        )
        .fromTo(
          labels,
          { yPercent: 110 },
          { yPercent: 0, stagger: 0.035, duration: 0.42 },
          0.06,
        )
        .fromTo(
          lines,
          { scaleX: 0 },
          { scaleX: 1, stagger: 0.035, duration: 0.3 },
          0.14,
        );

      return publish(tl, [panel, labels, lines]);
    });

    mm.add(MQ.desktop, () => {
      gsap.set(panel, {
        clearProps: "clipPath",
        xPercent: -105,
        autoAlpha: 1,
        ...HIDDEN,
      });
      gsap.set([labels, lines], { clearProps: "all" });

      const tl = timeline();
      tl.set(panel, { visibility: "visible", pointerEvents: "auto" }, 0)
        .to(panel, { xPercent: 0, duration: 0.45, ease: "power2.out" }, 0)
        .fromTo(
          labels,
          { yPercent: 110 },
          { yPercent: 0, stagger: 0.03, duration: 0.4, ease: "power2.out" },
          0.05,
        );

      return publish(tl, panel);
    });

    return () => {
      mm.revert();
      entryRef.current = null;
    };
  }, [panelRef, linksRef]);

  useEffect(() => {
    const entry = entryRef.current;
    if (entry?.reduced) {
      entry.tl.progress(open ? 1 : 0).pause();
      if (!open) gsap.set(panelRef.current, HIDDEN);
    } else if (entry && open) {
      entry.tl.play();
    } else if (entry && wasOpen.current) {
      entry.tl.reverse();
    }
    wasOpen.current = open;
  }, [open, panelRef]);
};

export const NavDrawer = ({ open, onClose }) => {
  const { t, navLinks } = useLanguage();
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const linksRef = useRef(null);

  useDrawerTimeline(open, panelRef, linksRef);

  const handleNavClick = (event, href) => {
    event.preventDefault();
    onClose();
    setTimeout(
      () => navigate(href, { state: { scrollDelay: MENU_CLOSE_MS } }),
      MENU_CLOSE_MS,
    );
  };

  return createPortal(
    <>
      <button
        type="button"
        className={cx(styles.navDrawerBackdrop, open && styles.isVisible)}
        aria-label={t.closeMenu}
        aria-hidden={!open}
        tabIndex={-1}
        onClick={onClose}
      />

      <div
        id="nav-panel"
        ref={panelRef}
        className={styles.navPanel}
        role={open ? "dialog" : undefined}
        aria-modal={open || undefined}
        aria-hidden={!open}
      >
        <nav
          className={styles.navPanelNav}
          aria-label={t.navAria}
          data-lenis-prevent=""
        >
          <div className={styles.navPanelLinks} ref={linksRef}>
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                to={href}
                className={styles.navPanelLink}
                onClick={(event) => handleNavClick(event, href)}
              >
                <span className={styles.navPanelLinkMask}>
                  <HoverSlideText
                    text={label}
                    className={styles.navPanelLinkText}
                    data-menu-label=""
                  />
                </span>
                <span className={styles.navPanelUnderline} data-menu-line="" />
              </Link>
            ))}
          </div>

          <div className={styles.navPanelFooter}>
            <LangSwitch
              className={styles.navPanelLang}
              buttonClassName={styles.navPanelLangBtn}
            />
            <a
              className={styles.navPanelApp}
              href={TG_APP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
            >
              <img
                className={cx(styles.osAppIcon, styles.navPanelAppIcon)}
                src="/img/smartphone.png"
                alt=""
                width={16}
                height={16}
                decoding="async"
                draggable={false}
              />
              <span className={styles.navPanelAppLabel}>{t.nav.app}</span>
            </a>
          </div>
        </nav>
      </div>
    </>,
    document.body,
  );
};
