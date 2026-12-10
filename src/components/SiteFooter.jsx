import { Link } from "react-router-dom";
import { useLanguage } from "../hooks/LanguageContext";
import { HoverSlideText } from "./HoverSlideText";
import styles from "../styles.module.scss";

const FOOTER_LINKS = ["/music", "/gigs"];

export const SiteFooter = () => {
  const { t, navLinks, socialLinks } = useLanguage();
  const links = navLinks.filter(({ href }) => FOOTER_LINKS.includes(href));

  return (
    <footer className={styles.siteFooter}>
      <div className={styles.footerInner}>
        <div className={styles.footerCols}>
          <div className={styles.footerCol}>
            <h2 className={styles.footerColTitle}>{t.footerColLinks}</h2>
            <ul className={styles.footerColList} role="list">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link className={styles.footerTextLink} to={href}>
                    <HoverSlideText text={label} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={`${styles.footerCol} ${styles.footerColFollow}`}>
            <h2 className={styles.footerColTitle}>{t.footerColFollow}</h2>
            <ul className={styles.footerColList} role="list">
              {socialLinks.map(({ key, label, href }) => (
                <li key={key}>
                  <a
                    className={styles.footerTextLink}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <HoverSlideText text={label} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <Link className={styles.footerMark} to="/" aria-label="DUMMFOUND">
            <span className={styles.footerMarkBadge} aria-hidden="true">
              df
            </span>
            <span className={styles.footerMarkText}>
              <span className={styles.footerMarkName}>DUMMFOUND</span>
              <span className={styles.footerMarkRights}>
                © {new Date().getFullYear()} {t.footerRights}
              </span>
            </span>
          </Link>

          <p className={styles.footerDisclaimer}>
            {t.footerInstagramDisclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
};
