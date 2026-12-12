# DUMMFOUND

Одностраничный сайт артиста (RU/EN): hero, about, music, booking, gigs, contact + радио-плеер.

## Стек
- React 19 + react-router-dom 7, Vite 6 (`@vitejs/plugin-react`), JavaScript (без TypeScript), ES modules
- SCSS (`sass`), CSS Modules (`styles.module.scss`) + глобальные переменные в `global.scss`
- GSAP, Lenis (плавный скролл), Embla carousel, @use-gesture, hls.js, simple-icons
- Деплой: GitHub Pages (`.github/workflows/deploy-pages.yml`), Node 20

## Команды
- `npm run dev` — dev-сервер (host: true)
- `npm run build` — `vite build` + копия `dist/index.html` → `dist/404.html` (SPA-fallback)
- `npm run preview` — предпросмотр сборки
- Тестов и линтера нет.

## Структура
- `src/App.jsx` — роуты; главная — один длинный скролл, пути `/about`, `/music` и т.д. лишь скроллят к секции; `/gigs/:slug` — GigPage
- `src/components/` — компоненты (`Section*.jsx` — секции главной, обёртка `Section.jsx`)
- `src/content/` — весь контент: `copy.js` (UI-строки ru/en), `gigs.js`, `releases.js`, `social.js`
- `src/hooks/` — контексты (`LanguageContext`, `RadioContext`) и хуки (`useLenis`, `useScrollToSection`, …)
- `src/lib/` — утилиты (`cx`, `gsap`, `media`, `radioEngine`, `viewport`)
- `public/` — шрифты, музыка (`music/tracks.json`), видео
- `brataniya-tur-preza/`, `brataniya-*.png` — отдельные материалы тура, не часть приложения

## Окружение
- `VITE_FORMSPREE_FORM_ID` (см. `.env.example`) — форма контактов
- `SITE_BASE` — base path Vite (`/` для своего домена; на Actions по умолчанию `/<repo>/`)

## Правила кода
- Функциональные компоненты, стрелочные функции, именованные экспорты (`export const X`), хуки в `src/hooks`
- 2 пробела, двойные кавычки, точки с запятой
- Классы: `styles.xxx` из CSS Modules, составные через `cx()` из `lib/cx`
- Цвета/шрифты — через CSS-переменные (`--color-*`, `--font-display`), не хардкодить
- Любой видимый текст — в `content/copy.js` сразу для `ru` и `en`; не хардкодить в JSX
- Данные выступлений/релизов правятся только в `content/*.js`; `slug` гига — часть URL, не переименовывать
- Комментарии короткие, поясняют «почему» (JSDoc `/** */` над модулями/компонентами)
