import { useCallback, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { MAIL } from "../content/social";
import { useLanguage } from "../hooks/LanguageContext";
import { cx } from "../lib/cx";
import { ContactForm, FORM_ID } from "./ContactForm";
import { Icon } from "./Icon";
import styles from "../styles.module.scss";

export const SectionContact = () => {
  const { t } = useLanguage();
  const form = t.contactForm;
  const titleId = useId();
  const [formOpen, setFormOpen] = useState(false);
  const closeForm = useCallback(() => setFormOpen(false), []);

  useEffect(() => {
    if (!formOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && closeForm();
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [formOpen, closeForm]);

  const drawer =
    FORM_ID && formOpen
      ? createPortal(
          <div
            className={cx(
              styles.contactDrawerLayer,
              styles.contactDrawerLayerOpen,
            )}
          >
            <button
              type="button"
              className={cx(styles.contactDrawerBackdrop, styles.isVisible)}
              aria-label={form.close}
              onClick={closeForm}
            />
            <div
              id="contact-form-panel"
              className={cx(styles.contactDrawer, styles.contactDrawerOpen)}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
            >
              <h3 id={titleId} className={styles.contactDrawerTitle}>
                {form.open}
              </h3>
              <div className={styles.contactDrawerBody} data-lenis-prevent="">
                <button
                  type="button"
                  className={styles.contactDrawerClose}
                  aria-label={form.close}
                  onClick={closeForm}
                >
                  <Icon
                    name="close"
                    className={styles.contactDrawerCloseIcon}
                    strokeWidth={1.75}
                  />
                </button>
                <p className={styles.contactFormIntro}>{form.intro}</p>
                <ContactForm wide labels={form} onSuccess={closeForm} />
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <section
      id="contact"
      className={cx(styles.section, styles.sectionContact)}
      data-section="contact"
      data-theme="gray"
    >
      <div className={styles.contactLayout}>
        <div className={styles.sectionTop}>
          <span className={styles.sectionSquare} aria-hidden="true" />
          <h2 className={styles.contactSectionLabel}>{t.contactLabel}</h2>
        </div>
        {/* Desktop: badge-height bridge glues label into the contact panel */}
        <div className={styles.contactBridge} aria-hidden="true" />

        <address className={styles.contactPanel}>
          <p className={styles.contactLead}>{form.intro}</p>

          <div className={styles.contactActions}>
            <a className={styles.contactMail} href={`mailto:${MAIL}`}>
              <Icon name="mail" className={styles.contactMailIcon} />
              <span className={styles.contactMailText}>{MAIL}</span>
            </a>

            {FORM_ID ? (
              <button
                type="button"
                className={styles.contactFormToggle}
                aria-expanded={formOpen}
                aria-controls="contact-form-panel"
                onClick={() => setFormOpen(true)}
              >
                <span>{form.open}</span>
              </button>
            ) : null}
          </div>
        </address>

        <div className={styles.contactFill} aria-hidden="true" />
      </div>
      {drawer}
    </section>
  );
};
