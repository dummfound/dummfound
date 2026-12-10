import { useEffect, useState } from "react";
import { cx } from "../lib/cx";
import styles from "../styles.module.scss";

export const FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID?.trim();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATUS_VISIBLE_MS = 7000;
const CLOSE_AFTER_SUCCESS_MS = 5000;
const EMPTY = { name: "", email: "", message: "" };

const Field = ({
  name,
  label,
  error,
  as: Control = "input",
  className,
  ...props
}) => {
  const id = `contact-${name}`;
  return (
    <div className={cx(styles.contactField, className)}>
      <label className={styles.contactLabel} htmlFor={id}>
        {label}
      </label>
      <Control
        id={id}
        name={name}
        className={cx(
          Control === "textarea" ? styles.contactTextarea : styles.contactInput,
          error && styles.contactInputInvalid,
        )}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className={styles.contactFieldError}>
          {error}
        </p>
      ) : null}
    </div>
  );
};

export const ContactForm = ({ labels, wide = false, onSuccess }) => {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  useEffect(() => {
    if (status !== "success" && status !== "error") return undefined;
    const timers = [setTimeout(() => setStatus("idle"), STATUS_VISIBLE_MS)];
    if (status === "success") {
      timers.push(setTimeout(() => onSuccess?.(), CLOSE_AFTER_SUCCESS_MS));
    }
    return () => timers.forEach(clearTimeout);
  }, [status, onSuccess]);

  if (!FORM_ID) return null;

  const email = values.email.trim();
  const errors = {
    email: !email
      ? labels.errorEmailRequired
      : EMAIL_RE.test(email)
        ? ""
        : labels.errorEmailInvalid,
    message: values.message.trim() ? "" : labels.errorMessageRequired,
  };
  const isValid = !errors.email && !errors.message;
  const shownError = (field) => (touched[field] ? errors[field] : "");

  const bind = (field) => ({
    value: values[field],
    onChange: (event) => {
      setValues((prev) => ({ ...prev, [field]: event.target.value }));
      if (status === "success" || status === "error") setStatus("idle");
    },
    onBlur: () => setTouched((prev) => ({ ...prev, [field]: true })),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isValid) {
      setSubmitAttempted(true);
      setTouched({ email: true, message: true });
      return;
    }
    setStatus("sending");
    const body = new FormData(event.currentTarget);
    try {
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: "POST",
        body,
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setValues(EMPTY);
        setTouched({});
        setSubmitAttempted(false);
      }
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };

  const showSummary = submitAttempted && !isValid;

  return (
    <form
      className={cx(styles.contactForm, wide && styles.contactFormWide)}
      onSubmit={handleSubmit}
      noValidate
    >
      <input type="hidden" name="_subject" value="DUMMFOUND — сайт" />
      {!isValid && status !== "success" ? (
        <p className={styles.contactFormHelper}>{labels.helper}</p>
      ) : null}

      <div className={styles.contactFormWideLayout}>
        <div className={styles.contactFormWideFields}>
          <Field
            name="name"
            label={labels.name}
            type="text"
            autoComplete="name"
            {...bind("name")}
          />
          <Field
            name="email"
            label={labels.email}
            type="email"
            autoComplete="email"
            error={shownError("email")}
            {...bind("email")}
          />
          <Field
            as="textarea"
            name="message"
            label={labels.message}
            className={styles.contactFieldMessage}
            rows={wide ? 4 : 5}
            error={shownError("message")}
            {...bind("message")}
          />
        </div>

        <div className={styles.contactFormWideAside}>
          <input
            type="text"
            name="_gotcha"
            tabIndex={-1}
            autoComplete="off"
            className={styles.contactHoneypot}
            aria-hidden="true"
          />
          {showSummary ? (
            <p
              className={styles.contactValidationSummary}
              role="alert"
              id="contact-form-summary"
            >
              {labels.summary}
            </p>
          ) : null}
          <button
            type="submit"
            className={styles.contactSubmit}
            disabled={status === "sending"}
            aria-describedby={showSummary ? "contact-form-summary" : undefined}
          >
            {status === "sending" ? labels.sending : labels.submit}
          </button>
        </div>
      </div>

      {status === "success" || status === "error" ? (
        <p className={styles.gigsType} role="status" aria-live="polite">
          {status === "success" ? labels.success : labels.error}
        </p>
      ) : null}
    </form>
  );
};
