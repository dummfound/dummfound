import { LANGS, useLanguage } from "../hooks/LanguageContext";
import { cx } from "../lib/cx";
import styles from "../styles.module.scss";

export const LangSwitch = ({ className, buttonClassName, ...rest }) => {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className={className} role="group" aria-label={t.langGroup} {...rest}>
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          className={cx(buttonClassName, code === lang && styles.isActive)}
          onClick={() => setLang(code)}
          aria-pressed={code === lang}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
};
