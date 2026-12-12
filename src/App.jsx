import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { GigPage } from "./components/GigPage";
import { Hero } from "./components/Hero";
import { Layout } from "./components/Layout";
import { SectionAbout } from "./components/SectionAbout";
import { SectionBooking } from "./components/SectionBooking";
import { SectionContact } from "./components/SectionContact";
import { SectionGigs } from "./components/SectionGigs";
import { SectionMusic } from "./components/SectionMusic";
import { LanguageProvider } from "./hooks/LanguageContext";
import { RadioProvider } from "./hooks/RadioContext";
import { useLenis } from "./hooks/useLenis";
import { useScrollToSection } from "./hooks/useScrollToSection";
import { ScrollTrigger } from "./lib/gsap";

/** The home page is one long scroll; these routes just scroll to a section. */
const HOME_PATHS = ["/", "/about", "/music", "/booking", "/gigs", "/contact"];

const HomePage = () => {
  const { pathname } = useLocation();
  const known = HOME_PATHS.includes(pathname);
  useScrollToSection(known);

  if (!known) return <Navigate to="/" replace />;

  return (
    <main id="main">
      <Hero />
      <SectionAbout />
      <SectionMusic />
      <SectionBooking />
      <SectionGigs />
      <SectionContact />
    </main>
  );
};

const App = () => {
  useLenis();
  const { pathname } = useLocation();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      ScrollTrigger.update();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <LanguageProvider>
      <RadioProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/gigs/:slug" element={<GigPage />} />
            <Route path="*" element={<HomePage />} />
          </Route>
        </Routes>
      </RadioProvider>
    </LanguageProvider>
  );
};

export default App;
