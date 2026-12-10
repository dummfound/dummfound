import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { COPY } from "../content/copy";
import { GIGS } from "../content/gigs";
import { RELEASES } from "../content/releases";
import { SOCIAL } from "../content/social";

export const LANGS = ["ru", "en"];
const STORAGE_KEY = "dummfound-lang";

const LanguageContext = createContext(null);

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};

const readStoredLang = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(stored)) return stored;
  } catch {
    /* storage blocked */
  }
  return "ru";
};

const pick = (value, lang) => (typeof value === "string" ? value : value[lang]);

const localize = (lang) => {
  const t = COPY[lang];
  const { home, about, music, booking, gigs, contact } = t.nav;

  return {
    t,
    navLinks: [
      { href: "/", label: home },
      { href: "/about", label: about },
      { href: "/music", label: music },
      { href: "/booking", label: booking },
      { href: "/gigs", label: gigs },
      { href: "/contact", label: contact },
    ],
    socialLinks: SOCIAL.map((item) => ({
      ...item,
      label: item.key === "instagram" ? t.instagramSocialLabel : item.label,
    })),
    releases: RELEASES.map(({ title, meta, href, action }) => ({
      title: pick(title, lang),
      meta: pick(meta, lang),
      href,
      linkLabel: t[action],
    })),
    gigs: GIGS.map(({ slug, date, [lang]: text }) => ({
      slug,
      date,
      type: t.tourType,
      typeNote: t.tourNote,
      ...text,
    })),
  };
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(readStoredLang);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* storage blocked */
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, ...localize(lang) }), [lang]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
