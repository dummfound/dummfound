import { useEffect, useRef } from "react";
import { gsap, SplitText } from "../lib/gsap";
import { prefersReducedMotion } from "../lib/media";
import styles from "../styles.module.scss";

export const REVEAL_EASE = "expo.out";

/**
 * GSAP SplitText + ScrambleTextPlugin (locomotive.ca stack).
 * Letters slide up out of a mask, then scramble while fully visible.
 */
export const RevealText = ({
  text,
  as: Tag = "span",
  className,
  delay = 0.1,
  stagger = 0.04,
  duration = 0.9,
  scrambleDuration = 0.55,
}) => {
  const textRef = useRef(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    const split = SplitText.create(el, {
      type: "chars",
      charsClass: styles.revealChar,
      aria: "auto",
    });

    const masks = split.chars.map((char) => {
      const mask = document.createElement("span");
      mask.className = styles.revealMask;
      char.parentNode.insertBefore(mask, char);
      mask.append(char);
      return mask;
    });
    const glyphs = split.chars.filter((char) => char.textContent.trim());

    gsap.set(split.chars, { yPercent: 120 });

    const tl = gsap.timeline({ delay });
    tl.to(split.chars, {
      yPercent: 0,
      duration,
      ease: REVEAL_EASE,
      stagger,
      force3D: true,
    });
    if (glyphs.length) {
      // start once the first letters have mostly risen into view
      tl.to(
        glyphs,
        {
          duration: scrambleDuration,
          stagger: stagger * 0.75,
          scrambleText: {
            text: "{original}",
            chars: "upperCase",
            speed: 1.2,
            delimiter: "",
          },
        },
        `-=${Math.max(0.35, duration - 0.25)}`,
      );
    }

    return () => {
      tl.kill();
      masks.forEach((mask) => {
        mask.parentNode?.insertBefore(mask.firstChild, mask);
        mask.remove();
      });
      split.revert();
    };
  }, [text, delay, stagger, duration, scrambleDuration]);

  return (
    <Tag className={className} aria-label={text}>
      <span ref={textRef} className={styles.revealLine} aria-hidden="true">
        {text}
      </span>
    </Tag>
  );
};
