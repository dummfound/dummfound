/**
 * Gigs in display order. Empty → the Gigs section shows "TBA" and the city
 * carousel is not rendered at all.
 *
 * `slug` is part of the URL (/gigs/:slug) — don't rename published gigs.
 * `image` is optional (carousel card); `type` / `typeNote` are optional
 * (tour name shown in the panel and on the gig page).
 *
 * {
 *   slug: "moscow-281126",
 *   date: "28.11.2026", // or "TBA"
 *   image: "/img/moscow.jpg",
 *   ru: { title: "Москва", location: "Клуб, Москва", body: "Выступление в Москве.", type: "Название тура", typeNote: "совместно с ..." },
 *   en: { title: "Moscow", location: "Club, Moscow", body: "Live in Moscow.", type: "Tour name", typeNote: "with ..." },
 * }
 */
export const GIGS = [];
