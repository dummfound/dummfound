import { useLanguage } from "../hooks/LanguageContext";
import { Icon } from "./Icon";
import { Section } from "./Section";
import styles from "../styles.module.scss";

export const SectionMusic = () => {
  const { t, releases } = useLanguage();

  return (
    <Section id="music" theme="dark" label={t.musicLabel}>
      <div className={styles.sectionBody}>
        <ul className={styles.releaseList} role="list">
          {releases.map(({ title, meta, href, linkLabel }) => (
            <li key={href}>
              <span className={styles.releaseTitle}>{title}</span>
              <span className={styles.releaseMeta}>{meta}</span>
              <a
                className={styles.releaseLink}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{linkLabel}</span>
                <Icon name="link" className={styles.linkIcon} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
};
