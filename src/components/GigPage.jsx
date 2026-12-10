import { useLayoutEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useLanguage } from "../hooks/LanguageContext";
import { scrollTo } from "../hooks/useLenis";
import { cx } from "../lib/cx";
import { Icon } from "./Icon";
import styles from "../styles.module.scss";

export const GigPage = () => {
  const { t, gigs } = useLanguage();
  const { slug } = useParams();
  const gig = gigs.find((item) => item.slug === slug);

  useLayoutEffect(() => {
    scrollTo(0, { immediate: true });
  }, [slug]);

  if (!gig) return <Navigate to="/gigs" replace />;

  return (
    <main id="main" className={cx(styles.gigPage, styles.gigPageWithBg)}>
      <div className={styles.gigPageBg} aria-hidden="true">
        <img
          src="/img/duocard.png"
          alt=""
          className={styles.gigPageBgImage}
          decoding="async"
        />
      </div>
      <div className={styles.gigPageSeam} aria-hidden="true" />

      <div className={styles.gigPageInner}>
        <Link className={styles.gigBack} to="/gigs">
          <Icon name="back" className={styles.gigBackIcon} />
          <span>{t.gigsBackLabel}</span>
        </Link>

        <article className={styles.gigArticle}>
          {gig.type ? (
            <p className={styles.gigsType}>
              {gig.type}
              {gig.typeNote ? (
                <span className={styles.gigsTitleNote}> ({gig.typeNote})</span>
              ) : null}
            </p>
          ) : null}
          <h1 className={styles.gigTitle}>{gig.title}</h1>
          <p className={styles.gigsMeta}>{gig.date}</p>
          <p className={styles.gigsLocation}>{gig.location}</p>
          <p className={styles.gigBody}>{gig.body}</p>
          <p className={styles.gigDetailsSoon}>{t.gigsDetailsSoon}</p>
        </article>
      </div>
    </main>
  );
};
