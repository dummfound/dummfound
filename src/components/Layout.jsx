import { Outlet } from "react-router-dom";
import { useLanguage } from "../hooks/LanguageContext";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import styles from "../styles.module.scss";

export const Layout = () => {
  const { t } = useLanguage();

  return (
    <>
      <a className={styles.skip} href="#main">
        {t.skip}
      </a>
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </>
  );
};
