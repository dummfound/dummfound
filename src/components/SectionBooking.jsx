import { MAIL } from "../content/social";
import { useLanguage } from "../hooks/LanguageContext";
import { cx } from "../lib/cx";
import { Section } from "./Section";
import styles from "../styles.module.scss";

const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(MAIL)}`;

export const SectionBooking = () => {
  const { t } = useLanguage();

  return (
    <Section id="booking" theme="gray" label={t.bookingLabel}>
      <div className={cx(styles.sectionBody, styles.prose)}>
        <p>{t.bookingP}</p>
        <dl className={styles.bookingFacts}>
          <div>
            <dt>{t.formatLabel}</dt>
            <dd className={styles.bookingFactValue}>{t.formatVal}</dd>
          </div>
          <div>
            <dt>{t.geoLabel}</dt>
            <dd>{t.geoVal}</dd>
          </div>
        </dl>
        <a
          className={styles.bookingButton}
          href={GMAIL_COMPOSE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className={styles.bookingButtonText}>{t.bookingCta}</span>
        </a>
      </div>
    </Section>
  );
};
