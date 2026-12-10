import { cx } from "../lib/cx";
import styles from "../styles.module.scss";

/** Shared frame of the home sections: square marker + label, then content. */
export const Section = ({
  id,
  theme,
  label,
  className,
  background,
  children,
}) => (
  <section
    id={id}
    className={cx(styles.section, className)}
    data-section={id}
    data-theme={theme}
  >
    {background}
    <div className={styles.sectionInner}>
      <div className={styles.sectionTop}>
        <span className={styles.sectionSquare} aria-hidden="true" />
        <h2 className={styles.sectionLabel}>{label}</h2>
      </div>
      {children}
    </div>
  </section>
);
