import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCompactChrome, useScrollChrome } from "../hooks/useHeaderChrome";
import { useLanguage } from "../hooks/LanguageContext";
import { scrollTo } from "../hooks/useLenis";
import { useNavMenu } from "../hooks/useNavMenu";
import { cx } from "../lib/cx";
import { prefersReducedMotion } from "../lib/media";
import { LangSwitch } from "./LangSwitch";
import { NavDrawer } from "./NavDrawer";
import { RadioTrigger } from "./Radio";
import styles from "../styles.module.scss";

export const SiteHeader = () => {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const { menuOpen, closeMenu, toggleMenu } = useNavMenu();
  const { scrolled, compact } = useScrollChrome(pathname);
  const compactVisual = compact && !menuOpen;
  const headerRef = useRef(null);

  useCompactChrome(headerRef, compactVisual);

  const handleLogoClick = () => {
    closeMenu();
    if (pathname === "/") scrollTo(0, { immediate: prefersReducedMotion() });
  };

  return (
    <>
      <header
        ref={headerRef}
        className={cx(
          styles.siteHeader,
          (scrolled || menuOpen) && styles.siteHeaderSolid,
          compactVisual && styles.siteHeaderCompact,
        )}
      >
        <div className={styles.chromeBar} data-chrome="bar">
          <Link
            className={styles.chromeBrand}
            to="/"
            onClick={handleLogoClick}
            aria-label={t.logoAria}
          >
            <span
              className={styles.chromeBrandBadge}
              data-chrome="badge"
              aria-hidden="true"
            >
              <span className={styles.chromeBrandBadgeText}>df</span>
            </span>
          </Link>

          <div className={styles.chromeTrail} data-chrome="trail">
            <LangSwitch
              className={styles.langSwitch}
              buttonClassName={styles.langSwitchBtn}
              data-chrome="ctrl"
            />
            <RadioTrigger />
            <button
              type="button"
              className={cx(
                styles.chromeMenuBtn,
                menuOpen && styles.chromeMenuBtnOpen,
              )}
              data-chrome="ctrl"
              aria-expanded={menuOpen}
              aria-controls="nav-panel"
              aria-label={menuOpen ? t.closeMenu : t.menu}
              onClick={toggleMenu}
            >
              <span className={styles.chromeMenuDot} aria-hidden="true" />
              <span className={styles.chromeMenuText}>
                {menuOpen ? t.close : t.menu}
              </span>
            </button>
          </div>
        </div>
      </header>

      <NavDrawer open={menuOpen} onClose={closeMenu} />
    </>
  );
};
