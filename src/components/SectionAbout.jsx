import { useLanguage } from "../hooks/LanguageContext";
import { cx } from "../lib/cx";
import { Section } from "./Section";
import styles from "../styles.module.scss";

const background = (
  <div className={styles.aboutBg} aria-hidden="true">
    <img
      className={styles.aboutBgImg}
      src="/img/about-bg.jpg"
      alt=""
      width={1600}
      height={900}
      decoding="async"
      loading="lazy"
      draggable={false}
    />
  </div>
);

export const SectionAbout = () => {
  const { t } = useLanguage();

  return (
    <Section
      id="about"
      theme="gray"
      label={t.aboutLabel}
      className={styles.sectionAbout}
      background={background}
    >
      <div className={cx(styles.sectionBody, styles.prose)}>
        <p>{t.aboutP}</p>
      </div>
    </Section>
  );
};
