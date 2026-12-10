import { cx } from "../lib/cx";
import styles from "../styles.module.scss";

/**
 * PK-style hover: each glyph slides up via translate,
 * the duplicate comes from text-shadow below (osmo / PK button).
 */
export const HoverSlideText = ({
  text = "",
  className,
  as: Tag = "span",
  ...rest
}) => (
  <Tag
    className={cx(styles.hoverSlide, className)}
    data-hover-slide=""
    aria-label={text}
    {...rest}
  >
    <span className={styles.hoverSlideTrack} aria-hidden="true">
      {Array.from(text, (char, index) => (
        <span
          key={index}
          className={styles.hoverSlideChar}
          style={{ "--char": index + 1 }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  </Tag>
);
