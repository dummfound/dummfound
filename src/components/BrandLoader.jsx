import styles from "../styles.module.scss";

const SIZE = 36;
const BAR_COUNT = 12;
const BARS = Array.from({ length: BAR_COUNT }, (_, i) => ({
  transform: `rotate(${(360 / BAR_COUNT) * i}deg)`,
  animationDelay: `${(-(BAR_COUNT - 1 - i) * (0.8 / BAR_COUNT)).toFixed(3)}s`,
}));

/** Circular staggered spinner (21st.dev / Efferd Spinner-1 style) with a label. */
export const BrandLoader = () => (
  <div className={styles.brandLoader} role="status" aria-live="polite">
    <div
      className={styles.spinner}
      style={{ width: SIZE, height: SIZE }}
      aria-hidden="true"
    >
      {BARS.map((style, i) => (
        <span key={i} className={styles.spinnerBar} style={style} />
      ))}
    </div>
    <span className={styles.brandLoaderText}>LOADING</span>
  </div>
);
