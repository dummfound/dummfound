import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { trackAppHeight } from "./lib/viewport";
import "./global.scss";
import "lenis/dist/lenis.css";

const BASE = import.meta.env.BASE_URL; // "/" or "/sub/"

const ensureIcon = (rel, href, type) => {
  const selector = `link[rel="${rel}"]${type ? `[type="${type}"]` : ""}`;
  let link = document.head.querySelector(selector);
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    if (type) link.type = type;
    document.head.append(link);
  }
  link.href = href;
};

ensureIcon("icon", `${BASE}favicon.svg`, "image/svg+xml");
ensureIcon("icon", `${BASE}favicon.png`, "image/png");
ensureIcon("apple-touch-icon", `${BASE}favicon.png`);

trackAppHeight();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename={BASE.replace(/\/$/, "") || undefined}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
