import { useLanguage } from "../hooks/LanguageContext";
import { useRadio } from "../hooks/RadioContext";
import { cx } from "../lib/cx";
import styles from "../styles.module.scss";

export const RadioTrigger = () => {
  const { t } = useLanguage();
  const { playing, loading, togglePlay } = useRadio();

  return (
    <button
      type="button"
      className={cx(
        styles.radioTrigger,
        (playing || loading) && styles.radioTriggerLive,
      )}
      data-chrome="radio"
      onClick={togglePlay}
      aria-label={playing ? t.radioPause : t.radioPlay}
      aria-pressed={playing}
      aria-busy={loading || undefined}
      title="Enjoy the music"
    >
      <svg
        className={cx(
          styles.radioTriggerIcon,
          !playing && styles.radioTriggerIconPlay,
        )}
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        {playing ? (
          <>
            <rect
              x="3.25"
              y="2.75"
              width="3.25"
              height="10.5"
              fill="currentColor"
            />
            <rect
              x="9.5"
              y="2.75"
              width="3.25"
              height="10.5"
              fill="currentColor"
            />
          </>
        ) : (
          <path d="M4 2.2 L13.2 8 L4 13.8 Z" fill="currentColor" />
        )}
      </svg>
    </button>
  );
};
