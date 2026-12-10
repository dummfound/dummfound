import { Link } from "react-router-dom";
import { useLanguage } from "../hooks/LanguageContext";
import { cx } from "../lib/cx";
import { GigsCarousel } from "./GigsCarousel";
import { Section } from "./Section";
import styles from "../styles.module.scss";

const PANEL_IMAGE = "/img/DSCF4120-2.jpg";

/** "16.10.2026" → "16.10."; missing date → "TBA" */
const formatGigLine = (date, title, tba) => {
  const short = !date || date === tba ? tba : date.replace(/\.20\d{2}$/, ".");
  return `${short}  ${title}`;
};

export const SectionGigs = () => {
  const { t, gigs } = useLanguage();
  const hasGigs = gigs.length > 0;
  const { type: tourTitle, typeNote: tourNote } = gigs[0] ?? {};

  return (
    <Section id="gigs" theme="orange" label={t.gigsLabel}>
      <div className={styles.sectionBody}>
        <div className={cx(styles.gigsSplit, !hasGigs && styles.gigsSplitSolo)}>
          <div className={styles.gigsPanel}>
            <div className={styles.gigsPanelMedia} aria-hidden="true">
              <img
                src={PANEL_IMAGE}
                alt=""
                className={styles.gigsPanelImage}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className={styles.gigsPanelContent}>
              {tourTitle ? (
                <h3 className={styles.gigsPanelTitle}>
                  <span className={styles.gigsTourBadge}>{tourTitle}</span>
                  {tourNote ? (
                    <span className={styles.gigsTourNoteBadge}>
                      ({tourNote})
                    </span>
                  ) : null}
                </h3>
              ) : null}

              {hasGigs ? (
                <>
                  <ul className={styles.gigsList} role="list">
                    {gigs.map(({ slug, title, date }) => (
                      <li key={slug} className={styles.gigsItem}>
                        <Link
                          className={styles.gigsItemLink}
                          to={`/gigs/${slug}`}
                        >
                          {formatGigLine(date, title, t.gigsTba)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className={styles.gigsTba}>& {t.gigsTba}</p>
                  <p className={styles.gigsHint}>{t.gigsHint}</p>
                </>
              ) : (
                <p className={cx(styles.gigsTba, styles.gigsTbaSolo)}>
                  {t.gigsTba}
                </p>
              )}
            </div>
          </div>

          {hasGigs ? (
            <GigsCarousel
              gigs={gigs}
              fallbackImage={PANEL_IMAGE}
              label={t.gigsLabel}
            />
          ) : null}
        </div>
      </div>
    </Section>
  );
};
