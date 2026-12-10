import { useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx";
import styles from "../styles.module.scss";

export const FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID?.trim();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATUS_VISIBLE_MS = 7000;
const CLOSE_AFTER_SUCCESS_MS = 5000;
const MESSAGE_MAX = 2000;
const COUNTER_FROM = MESSAGE_MAX * 0.7;
const EMPTY = { name: "", email: "", message: "" };

/** Поле с плавающей подписью: label поднимается по :focus / :not(:placeholder-shown) (в CSS). */
const Field = ({
  name,
  label,
  error,
  counter,
  as: Control = "input",
  className,
  ...props
}) => {
  const id = `contact-${name}`;
  return (
    <div className={cx(styles.contactField, className)}>
      <div className={styles.contactControl}>
        <Control
          id={id}
          name={name}
          placeholder=" "
          className={cx(
            Control === "textarea"
              ? styles.contactTextarea
              : styles.contactInput,
            error && styles.contactInputInvalid,
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        <label className={styles.contactLabel} htmlFor={id}>
          {label}
        </label>
        <span className={styles.contactLine} aria-hidden="true" />
        {counter ? (
          <span className={styles.contactCounter} aria-hidden="true">
            {counter}
          </span>
        ) : null}
      </div>
      <div
        className={cx(
          styles.contactFieldErrorWrap,
          error && styles.contactFieldErrorOpen,
        )}
      >
        <p id={`${id}-error`} className={styles.contactFieldError}>
          {error}
        </p>
      </div>
    </div>
  );
};

export const ContactForm = ({ labels, wide = false, onSuccess }) => {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const formRef = useRef(null);
  const messageRef = useRef(null);

  useEffect(() => {
    if (status !== "success" && status !== "error") return undefined;
    const timers = [setTimeout(() => setStatus("idle"), STATUS_VISIBLE_MS)];
    if (status === "success") {
      timers.push(setTimeout(() => onSuccess?.(), CLOSE_AFTER_SUCCESS_MS));
    }
    return () => timers.forEach(clearTimeout);
  }, [status, onSuccess]);

  // Textarea растёт вместе с текстом, чтобы не прокручивать внутри поля.
  useEffect(() => {
    const el = messageRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [values.message]);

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
  const isSuccess = status === "success";
  const hasResult = isSuccess || status === "error";
  const messageLength = values.message.length;

  return (
    <form
      className={cx(styles.contactForm, wide && styles.contactFormWide)}
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
    >
      <input type="hidden" name="_subject" value={labels.subject} />
      {!isValid && !isSuccess ? (
        <p className={styles.contactFormHelper}>{labels.helper}</p>
      ) : null}

      <div className={styles.contactFormWideLayout}>
        <div className={styles.contactFormWideFields}>
          <Field
            name="name"
            label={`${labels.name} · ${labels.optional}`}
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
            ref={messageRef}
            maxLength={MESSAGE_MAX}
            counter={
              messageLength > COUNTER_FROM
                ? `${messageLength} / ${MESSAGE_MAX}`
                : ""
            }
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
            {status === "sending" ? (
              <>
                <span className={styles.contactSpinner} aria-hidden="true" />
                {labels.sending}
              </>
            ) : (
              <>
                {labels.submit}
                {/* <span className={styles.contactSubmitArrow} aria-hidden="true">
                  →
                </span> */}
              </>
            )}
          </button>
        </div>
      </div>

      {hasResult ? (
        <div
          className={cx(
            styles.contactStatus,
            isSuccess ? styles.contactStatusSuccess : styles.contactStatusError,
          )}
          role="status"
          aria-live="polite"
        >
          <span className={styles.contactStatusIcon} aria-hidden="true">
            {isSuccess ? (
              <svg viewBox="0 0 24 24" width="100%" height="100%">
                <path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="square"
                  pathLength="1"
                />
              </svg>
            ) : (
              "!"
            )}
          </span>
          <p className={styles.contactStatusText}>
            {isSuccess ? labels.success : labels.error}
          </p>
          {!isSuccess ? (
            <button
              type="button"
              className={styles.contactRetry}
              onClick={() => formRef.current?.requestSubmit()}
            >
              {labels.retry}
            </button>
          ) : null}
          {/* Полоска — обратный отсчёт до автозакрытия/скрытия статуса. */}
          <span
            className={styles.contactStatusBar}
            style={{
              animationDuration: `${
                isSuccess && onSuccess
                  ? CLOSE_AFTER_SUCCESS_MS
                  : STATUS_VISIBLE_MS
              }ms`,
            }}
            aria-hidden="true"
          />
        </div>
      ) : null}
    </form>
  );
};
