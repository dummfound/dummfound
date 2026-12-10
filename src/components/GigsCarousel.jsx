import { useCallback, useSyncExternalStore } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Link } from "react-router-dom";
import { cx } from "../lib/cx";
import styles from "../styles.module.scss";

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

/** City cards + dots. Rendered only when there is at least one gig. */
export const GigsCarousel = ({ gigs, fallbackImage, label }) => {
  const [viewportRef, api] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    slidesToScroll: 1,
    loop: gigs.length > 1,
    duration: 25,
  });
  const selected = useSelectedSnap(api);

  return (
    <>
      <div className={styles.gigsCitySlider}>
        <div className={styles.gigsCityViewport} ref={viewportRef}>
          <div className={styles.gigsCityTrack}>
            {gigs.map(({ slug, title, image }, index) => (
              <div className={styles.gigsCitySlide} key={slug}>
                <Link
                  className={styles.gigsCityCard}
                  to={`/gigs/${slug}`}
                  draggable={false}
                >
                  <img
                    src={image ?? fallbackImage}
                    alt=""
                    className={styles.gigsCityImage}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                    onLoad={() => api?.reInit()}
                  />
                  <span className={styles.gigsCityName}>{title}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {gigs.length > 1 ? (
        <div className={styles.gigsCityDots} role="tablist" aria-label={label}>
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
              onClick={() => api?.scrollTo(index)}
            />
          ))}
        </div>
      ) : null}
    </>
  );
};
