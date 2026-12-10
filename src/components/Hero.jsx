import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../hooks/LanguageContext";
import { gsap, ScrollTrigger } from "../lib/gsap";
import { MQ, useMediaQuery } from "../lib/media";
import { BrandLoader } from "./BrandLoader";
import { HoverSlideText } from "./HoverSlideText";
import { RevealText, REVEAL_EASE } from "./RevealText";
import styles from "../styles.module.scss";

const HERO_IMAGE = "/img/mainhero2.jpg";
const BRAND = "DUMMFOUND";
/** Show the page even if the photo never arrives. */
const IMAGE_TIMEOUT_MS = 8000;

export const Hero = () => {
  const { t } = useLanguage();
  const reduceMotion = useMediaQuery(MQ.reducedMotion);
  const isDesktop = useMediaQuery(MQ.desktop);
  const [imageSettled, setImageSettled] = useState(false);
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const fadeRef = useRef(null);
  const stampRef = useRef(null);
  const ctasScrollRef = useRef(null);
  const ctasRef = useRef(null);

  const ready = reduceMotion || imageSettled;
  const settle = () => setImageSettled(true);

  useEffect(() => {
    const id = setTimeout(settle, IMAGE_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (reduceMotion || !ready) return undefined;

    const section = sectionRef.current;
    const ctaDelay = 0.35 + BRAND.length * 0.04 + 0.4;
    const bgScale = isDesktop ? 1.025 : 1.05;
    const heroMostlyGone = () =>
      section.getBoundingClientRect().bottom < window.innerHeight * 0.4;

    const ctx = gsap.context(() => {
      gsap.set(bgRef.current, { transformOrigin: "70% 40%", scale: bgScale });
      gsap.set(fadeRef.current, { autoAlpha: 0 });
      gsap.set(stampRef.current, { y: 28, autoAlpha: 0 });
      gsap.set(ctasScrollRef.current, { autoAlpha: 1, y: 0 });

      gsap
        .timeline({ defaults: { ease: REVEAL_EASE } })
        .to(bgRef.current, { scale: 1, duration: 1.4 }, 0)
        .to(stampRef.current, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.25);

      if (heroMostlyGone()) {
        gsap.set(ctasRef.current, { autoAlpha: 1, y: 0 });
      } else {
        gsap.fromTo(
          ctasRef.current,
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.85,
            ease: REVEAL_EASE,
            delay: ctaDelay,
          },
        );
      }

      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 26px",
            end: "+=80%",
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        })
        .fromTo(
          bgRef.current,
          { scale: 1 },
          { scale: bgScale, ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          fadeRef.current,
          { autoAlpha: 0 },
          { autoAlpha: 0.35, ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          stampRef.current,
          { scale: 1, y: 0 },
          { scale: 0.985, y: -6, ease: "none", duration: 1 },
          0,
        )
        .fromTo(
          ctasScrollRef.current,
          { autoAlpha: 1, y: 0 },
          { autoAlpha: 0, y: 10, ease: "none", duration: 0.4 },
          0,
        );

      requestAnimationFrame(() => ScrollTrigger.refresh());
    }, section);

    return () => ctx.revert();
  }, [reduceMotion, ready, isDesktop]);

  const ctas = [
    { to: "/music", label: t.heroCtaMusic },
    { to: "/booking", label: t.heroCtaBooking },
  ];

  return (
    <section
      id="top"
      ref={sectionRef}
      className={styles.hero}
      aria-label={BRAND}
      aria-busy={!ready || undefined}
    >
      <div
        ref={bgRef}
        className={`${styles.heroBg}${ready ? ` ${styles.heroBgReady}` : ""}`}
        aria-hidden="true"
      >
        {/* Black field + multiply grain. Photo sits above — no grain on it. */}
        <div className={styles.heroBgField} aria-hidden="true">
          <svg className={styles.heroBgFieldFilter} aria-hidden="true">
            <filter
              id="df-hero-grain"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="1.6"
                numOctaves="2"
                stitchTiles="stitch"
                result="noise"
              />
              <feColorMatrix
                in="noise"
                type="matrix"
                values="0 0 0 0 0.5
                        0 0 0 0 0.5
                        0 0 0 0 0.5
                        0 0 0 0.4 0"
                result="grain"
              />
              <feBlend in="SourceGraphic" in2="grain" mode="multiply" />
            </filter>
          </svg>
        </div>
        <img
          className={styles.heroPhoto}
          src={HERO_IMAGE}
          alt=""
          decoding="async"
          fetchPriority="high"
          onLoad={settle}
          onError={settle}
        />
      </div>

      {ready ? null : (
        <div className={styles.heroLoader}>
          <BrandLoader />
        </div>
      )}

      <div className={styles.heroScrim} aria-hidden="true" />
      <div ref={fadeRef} className={styles.heroFade} aria-hidden="true" />

      <div className={styles.heroInner} aria-hidden={!ready || undefined}>
        {ready ? (
          <div className={styles.heroCopy}>
            <div ref={stampRef} className={styles.heroStamp}>
              <RevealText
                text={BRAND}
                as="h1"
                className={styles.heroTitle}
                delay={0.1}
                stagger={0.04}
                duration={0.9}
                scrambleDuration={0.6}
              />
            </div>

            <nav ref={ctasScrollRef} className={styles.heroCtasScroll}>
              <div
                ref={ctasRef}
                className={styles.heroCtas}
                style={reduceMotion ? undefined : { opacity: 0 }}
              >
                {ctas.map(({ to, label }) => (
                  <Link key={to} className={styles.heroCtaBtn} to={to}>
                    <HoverSlideText text={label} />
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        ) : null}
      </div>
    </section>
  );
};
