import { useCallback, useSyncExternalStore } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../hooks/LanguageContext";
import { cx } from "../lib/cx";
import { Section } from "./Section";
import styles from "../styles.module.scss";

const PANEL_IMAGE = "/img/DSCF4120-2.jpg";
const CITY_POSTER = "/img/brataniya-tour-poster.jpg";

/** "16.10.2026" → "16.10."; missing date → "TBA" */
const formatGigLine = (date, title) => {
  const short =
    !date || date === "TBA" ? "TBA" : date.replace(/\.20\d{2}$/, ".");
  return `${short}  ${title}`;
};

const useSelectedSnap = (api) => {
  const subscribe = useCallback(
    (notify) => {
      if (!api) return () => {};
      api.on("select", notify);
      api.on("reInit", notify);
      return () => {
        api.off("select", notify);
        api.off("reInit", notify);
      };
    },
    [api],
  );
  return useSyncExternalStore(subscribe, () => api?.selectedScrollSnap() ?? 0);
};

export const SectionGigs = () => {
  const { t, gigs } = useLanguage();
  const { type: tourTitle, typeNote: tourNote } = gigs[0] ?? {};

  const [cityRef, cityApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: 1,
    loop: gigs.length > 1,
    duration: 25,
  });
  const selected = useSelectedSnap(cityApi);

  return (
    <Section id="gigs" theme="orange" label={t.gigsLabel}>
      <div className={styles.sectionBody}>
        <div className={styles.gigsSplit}>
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
              <ul className={styles.gigsList} role="list">
                {gigs.map(({ slug, title, date }) => (
                  <li key={slug} className={styles.gigsItem}>
                    <Link className={styles.gigsItemLink} to={`/gigs/${slug}`}>
                      {formatGigLine(date, title)}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className={styles.gigsTba}>& TBA</p>
              <p className={styles.gigsHint}>{t.gigsHint}</p>
            </div>
          </div>

          <div className={styles.gigsCitySlider}>
            <div className={styles.gigsCityViewport} ref={cityRef}>
              <div className={styles.gigsCityTrack}>
                {gigs.map(({ slug, title }, index) => (
                  <div className={styles.gigsCitySlide} key={slug}>
                    <Link
                      className={styles.gigsCityCard}
                      to={`/gigs/${slug}`}
                      draggable={false}
                    >
                      <img
                        src={CITY_POSTER}
                        alt=""
                        className={styles.gigsCityImage}
                        loading={index === 0 ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                        onLoad={() => cityApi?.reInit()}
                      />
                      <span className={styles.gigsCityName}>{title}</span>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {gigs.length > 1 ? (
            <div
              className={styles.gigsCityDots}
              role="tablist"
              aria-label={t.gigsLabel}
            >
              {gigs.map(({ slug, title }, index) => (
                <button
                  key={slug}
                  type="button"
                  role="tab"
                  aria-selected={selected === index}
                  aria-label={`${title}, ${index + 1} / ${gigs.length}`}
                  className={cx(
                    styles.gigsCityDot,
                    selected === index && styles.gigsCityDotActive,
                  )}
                  onClick={() => cityApi?.scrollTo(index)}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </Section>
  );
};
