# Bugle Planet

A bilingual (Ukrainian / English) local news portal for Kalush, Ivano-Frankivsk region. Readers browse, search and save news; journalists publish their own; administrators manage users and moderate content. The frontend is a strict-TypeScript single-page app that runs against either a built-in **mock backend** (no server needed) or a real **Spring Boot REST API**.

**Live demo:** [vscrm.github.io/Bugle-Planet](https://vscrm.github.io/Bugle-Planet/)

<div align="center">

<a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT"></a>
<a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-61dafb.svg" alt="React"></a>
<a href="https://react.dev/reference/react-dom"><img src="https://img.shields.io/badge/React_DOM-19-61dafb.svg" alt="React DOM"></a>
<a href="https://reactrouter.com"><img src="https://img.shields.io/badge/React_Router-7-ca4245.svg" alt="React Router"></a>
<a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-6-3178c6.svg" alt="TypeScript"></a>
<a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-8-646cff.svg" alt="Vite"></a>
<a href="https://github.com/vitejs/vite-plugin-react"><img src="https://img.shields.io/badge/Vite_React_plugin-6-646cff.svg" alt="Vite React plugin"></a>
<a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js-20.19%2B-339933.svg" alt="Node.js"></a>
<a href="https://axios-http.com"><img src="https://img.shields.io/badge/Axios-1-5a29e4.svg" alt="Axios"></a>
<a href="https://zod.dev"><img src="https://img.shields.io/badge/Zod-4-3e67b1.svg" alt="Zod"></a>
<a href="https://tiptap.dev"><img src="https://img.shields.io/badge/Tiptap-3-0d0d0d.svg" alt="Tiptap"></a>
<a href="https://lucide.dev"><img src="https://img.shields.io/badge/Lucide-1-f56565.svg" alt="Lucide"></a>
<a href="https://fonts.google.com"><img src="https://img.shields.io/badge/Google_Fonts-Playfair_Merriweather-4285f4.svg" alt="Google Fonts"></a>
<a href="https://www.npmjs.com/package/bcrypt-ts"><img src="https://img.shields.io/badge/bcrypt--ts-8-555555.svg" alt="bcrypt-ts"></a>
<a href="https://github.com/brix/crypto-js"><img src="https://img.shields.io/badge/crypto--js-4-555555.svg" alt="crypto-js"></a>
<a href="https://www.emailjs.com/docs/sdk/installation/"><img src="https://img.shields.io/badge/EmailJS-4-ff7a1a.svg" alt="EmailJS"></a>
<a href="https://www.npmjs.com/package/write-excel-file"><img src="https://img.shields.io/badge/write--excel--file-4-217346.svg" alt="write-excel-file"></a>
<a href="https://vitest.dev"><img src="https://img.shields.io/badge/Vitest-4-6e9f18.svg" alt="Vitest"></a>
<a href="https://vitest.dev/guide/ui"><img src="https://img.shields.io/badge/Vitest_UI-4-6e9f18.svg" alt="Vitest UI"></a>
<a href="https://testing-library.com/docs/react-testing-library/intro"><img src="https://img.shields.io/badge/Testing_Library-16-e33332.svg" alt="Testing Library"></a>
<a href="https://github.com/testing-library/jest-dom"><img src="https://img.shields.io/badge/jest--dom-6-e33332.svg" alt="jest-dom"></a>
<a href="https://testing-library.com/docs/user-event/intro"><img src="https://img.shields.io/badge/user--event-14-e33332.svg" alt="user-event"></a>
<a href="https://github.com/jsdom/jsdom"><img src="https://img.shields.io/badge/jsdom-29-f7df1e.svg" alt="jsdom"></a>
<a href="https://eslint.org"><img src="https://img.shields.io/badge/ESLint-10-4b32c3.svg" alt="ESLint"></a>
<a href="https://typescript-eslint.io"><img src="https://img.shields.io/badge/typescript--eslint-8-3178c6.svg" alt="typescript-eslint"></a>
<a href="https://react.dev/reference/eslint-plugin-react-hooks"><img src="https://img.shields.io/badge/react--hooks_plugin-7-61dafb.svg" alt="react-hooks plugin"></a>
<a href="https://github.com/ArnaudBarre/eslint-plugin-react-refresh"><img src="https://img.shields.io/badge/react--refresh_plugin-0.5-61dafb.svg" alt="react-refresh plugin"></a>
<a href="https://github.com/sindresorhus/globals"><img src="https://img.shields.io/badge/globals-17-4b32c3.svg" alt="globals"></a>
<a href="https://prettier.io"><img src="https://img.shields.io/badge/Prettier-3-ff69b4.svg" alt="Prettier"></a>
<a href="https://github.com/tschaub/gh-pages"><img src="https://img.shields.io/badge/gh--pages-6-222222.svg" alt="gh-pages"></a>
<a href="https://pages.github.com"><img src="https://img.shields.io/badge/GitHub_Pages-live_demo-222222.svg" alt="GitHub Pages"></a>

</div>

---

## Contents

- [Bugle Planet](#bugle-planet)
  - [Contents](#contents)
  - [Features](#features)
  - [Quick start](#quick-start)
  - [Configuration](#configuration)
  - [Backend API contract](#backend-api-contract)
    - [Public and account endpoints](#public-and-account-endpoints)
    - [Journalist and admin endpoints](#journalist-and-admin-endpoints)
    - [Conventions](#conventions)
  - [Roles and pages](#roles-and-pages)
  - [Images: upload, crop, resize](#images-upload-crop-resize)
  - [Top-stories slider](#top-stories-slider)
  - [Architecture](#architecture)
  - [Internationalisation](#internationalisation)
  - [Runtime validation (Zod)](#runtime-validation-zod)
  - [Security](#security)
  - [Performance and accessibility](#performance-and-accessibility)
  - [Testing](#testing)
  - [Code quality](#code-quality)
  - [Project structure](#project-structure)
    - [Folder map](#folder-map)
    - [Full tree](#full-tree)
  - [Deployment (GitHub Pages)](#deployment-github-pages)
  - [License](#license)

---

## Features

- **News** — card grid, category filter, sorting by date, full-text and date-range search, article page with
  optimistic "save" and a pending-save that survives the redirect to the login page.
- **Top-stories slider** — the 7 newest news on the home page in a smooth, seamless carousel with progress bars,
  autoplay (pausable), swipe and keyboard control (see [Top-stories slider](#top-stories-slider)).
- **Aligned card grid** — equal-height cards whose author line and save button always sit on the same level;
  an incomplete last row is centred under the rows above it.
- **Accounts** — email + password registration and sign-in with a live strength meter, "Sign in with Google",
  password reset by a 6-digit code, profile editing (nickname, password, journalist full name and photo).
- **Roles** — `USER`, `JOURNALIST`, `ADMIN`, hidden and guarded in the UI by route guards (the server enforces them too).
- **Journalist cabinet** — write, edit and delete own news with a picture and a Word-like text editor (headings, bold, italic,
  lists, alignment, paste from Word); the author's name and photo are
  shown on cards and article pages; a table of own news with view counters.
- **Admin panel** — manage users (role, block), journalist statistics with CSV / Excel export, moderation of
  every news item.
- **Imported news** — items with an external `sourceUrl` show a source link that opens in a new tab.
- **Picture cropper** — when a photo is chosen, the user decides exactly which part is kept (see
  [Images](#images-upload-crop-resize)).
- **Two backends, one code base** — `VITE_USE_MOCK=true` keeps all data in `localStorage` for demos and tests.
- **Routing** — lazy-loaded pages; an unknown URL falls back to the home page.
- **UA / EN** — every UI string, validation message, date and the news content itself switch language instantly.

---

## Quick start

Requires Node.js 20.19+ or 22.12+ (a Vite 8 requirement, enforced through `engines` in `package.json`).

```bash
npm install
cp .env.example .env      # optional: the defaults already run the mock backend
npm run dev               # http://localhost:5173
```

| Script                 | What it does                                           |
| ---------------------- | ------------------------------------------------------ |
| `npm run dev`          | Dev server with hot reload                             |
| `npm run build`        | Production build to `dist/`                            |
| `npm run preview`      | Serve the production build on port 4173                |
| `npm run typecheck`    | `tsc --noEmit` over the whole project                  |
| `npm run lint`         | ESLint over the whole project                          |
| `npm run format`       | Format every file with Prettier (writes changes)       |
| `npm run format:check` | Verify formatting without changing files (use in CI)   |
| `npm test`             | All tests once (CI mode)                               |
| `npm run test:watch`   | Tests in watch mode                                    |
| `npm run test:ui`      | Vitest UI in the browser                               |
| `npm run deploy`       | Build and publish `dist/` to GitHub Pages (`gh-pages`) |

---

## Configuration

Everything is configured through Vite environment variables (`.env`, `.env.production` or the hosting
platform). Copy [`.env.example`](./.env.example) to `.env`; **`.env` is git-ignored, only the example is committed.**

| Variable                | Meaning                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `VITE_USE_MOCK`         | `true` — data lives in the browser, no server. `false` — the real backend                |
| `VITE_API_URL`          | **Required** with the real backend, no default: `https://api.example.com/api`            |
| `VITE_API_TIMEOUT_MS`   | Request timeout; a sleeping free-tier server may need ~30 s (default `30000`)            |
| `VITE_BASE_PATH`        | Path the site is served from, e.g. `/Bugle-Planet/` on GitHub Pages (default `/`)        |
| `VITE_DEV_PROXY_TARGET` | Only for a relative `VITE_API_URL` such as `/api`: where `npm run dev` forwards it       |
| `VITE_MOCK_DELAY_MS`    | Artificial latency of the mock backend (default `600`)                                   |
| `VITE_MOCK_*`           | Demo admin / journalist accounts of the **mock** backend; an empty pair means no account |
| `VITE_EMAILJS_*`        | Reset-code letters in mock mode; when empty, the code is shown on screen instead         |

How the configuration is applied:

- With `VITE_USE_MOCK=false` and no `VITE_API_URL`, the build and the app stop with a message saying what to set.
- The CSP `connect-src` is generated from `VITE_API_URL` (and EmailJS when configured) by a small Vite plugin,
  so no address is typed into `index.html`.
- With the real backend, `vite.config.ts` blanks all `VITE_MOCK_*` values at build time, so a shared `.env`
  can never leak demo passwords into a production bundle.
- **Every `VITE_*` value ends up in the public JavaScript.** Real secrets belong only to the backend's own
  environment. Demo passwords must be throw-away values.
- `404.html` (the GitHub Pages single-page-app fallback) is generated at build time from `VITE_BASE_PATH`, so renaming the repository needs no file edit.

---

## Backend API contract

Used when `VITE_USE_MOCK=false`. Base URL = `VITE_API_URL`; JSON in, JSON out. **Passwords are sent as plain
text over HTTPS** — the server validates the rules and stores only a salted hash.

### Public and account endpoints

| Method | Path                                    | Auth | Body → response                                                                                     |
| ------ | --------------------------------------- | :--: | --------------------------------------------------------------------------------------------------- |
| GET    | `/articles`                             |  —   | `Accept-Language: uk\|en` → `Article[]` (without `content`)                                         |
| GET    | `/articles/:id`                         |  —   | → `Article` (with `content`); 404 if unknown                                                        |
| POST   | `/articles/:id/view`                    |  —   | reports an opening → 204; the token is optional and, if sent, the author and admins are not counted |
| POST   | `/auth/register`                        |  —   | `{email, password, nickname?}` → `{success, token, user}`                                           |
| POST   | `/auth/login`                           |  —   | `{email, password}` → `{success, token, user}`                                                      |
| GET    | `/auth/me`                              |  ✅  | → `user`                                                                                            |
| POST   | `/auth/forgot-password`                 |  —   | `{email}` → `{success, email, sent, devCode?}` (identical for unknown email)                        |
| POST   | `/auth/reset-password`                  |  —   | `{email, code, password}` → `{success, token, user}`                                                |
| PUT    | `/users/me`                             |  ✅  | `{nickname?, password?, currentPassword?, fullName?, avatarImageId?}` → `user`                      |
| GET    | `/users/me/saved`                       |  ✅  | → `Article[]`                                                                                       |
| PUT    | `/users/me/saved/:id`                   |  ✅  | idempotent save → 204                                                                               |
| DELETE | `/users/me/saved/:id`                   |  ✅  | idempotent remove → 204                                                                             |
| GET    | `{backend}/oauth2/authorization/google` |  —   | starts Google sign-in; the backend redirects to `/oauth-callback#token=<jwt>`                       |

### Journalist and admin endpoints

| Method | Path                       | Role       | Purpose                                                                        |
| ------ | -------------------------- | ---------- | ------------------------------------------------------------------------------ |
| POST   | `/images`                  | JOURNALIST | multipart `file` + `kind=article\|avatar` → `{id, url}`                        |
| GET    | `/journalist/articles`     | JOURNALIST | own news: `{id, title, category, publishedAt, views}[]`                        |
| GET    | `/journalist/articles/:id` | JOURNALIST | own article for the editor (404 for someone else's)                            |
| POST   | `/journalist/articles`     | JOURNALIST | `{title, category, excerpt, content, imageId?, imageCredit?, rightsConfirmed}` |
| PUT    | `/journalist/articles/:id` | JOURNALIST | same body; own articles only                                                   |
| DELETE | `/journalist/articles/:id` | JOURNALIST | own articles only                                                              |
| GET    | `/admin/users?query=`      | ADMIN      | users with role and status                                                     |
| PATCH  | `/admin/users/:id`         | ADMIN      | `{role?, enabled?}`; not on yourself, never the last admin                     |
| GET    | `/admin/stats/journalists` | ADMIN      | per journalist: news count, views, last publication, headlines                 |
| GET    | `/admin/articles`          | ADMIN      | every news item for moderation                                                 |
| DELETE | `/admin/articles/:id`      | ADMIN      | take a news item down                                                          |

### Conventions

- **Roles:** `USER` reads and saves news · `JOURNALIST` writes their own · `ADMIN` manages users, sees
  statistics and removes news that break the rules (an admin does not write news). Registration always creates
  a `USER`; an admin grants `JOURNALIST`. The user object carries `role`, `fullName` and `avatar`; an article
  carries `author`, `authorAvatar`, `imageCredit`, `publishedAt` (ISO time) and `views`.
- **Errors** are RFC 9457 problems with a machine-readable `code` (`email_taken`, `invalid_credentials`,
  `invalid_code`, `wrong_password`, `weak_password`, `rate_limit` + `retryAfterMinutes`, `account_disabled`,
  `cannot_modify_self`, `last_admin`, `article_not_found`, `rights_required`, `image_type`, `image_size`, …).
  `services/apiError.ts` maps them to the codes that `resolveAuthError` translates.
- **Token handling:** the Bearer token is attached only to `/users/*`, `/auth/me`, `/journalist/*`, `/images` and
  `/admin/*`; public routes never receive it. A `401` on a request that carried a token signs the user out, so
  the backend must answer a wrong current password with `400`, not `401`.
- **Password rules** (backend-enforced, mirrored in `utils/validation.ts`): 8–72 characters, Latin letters,
  digits and symbols without spaces, at least one uppercase letter, one lowercase letter and one digit.
- **Google accounts:** the user object carries `hasPassword`. A Google-only account (`hasPassword: false`) sees a
  "Create a password" banner and is not asked for a current password. If the same email was registered with a
  password earlier, the backend removes it on the first Google sign-in, so the banner appears for that user too.
- **Imported news:** `sourceName` / `sourceUrl` (http/https only, validated) turn the card into a short summary
  with a "Read the full article at the source" link (`rel="noopener noreferrer"`).
- **Exports:** the journalist statistics can be downloaded as CSV (`;`-separated, UTF-8 with BOM so Excel keeps
  Cyrillic intact; cells starting with `= + - @` are neutralised against formula injection) or as `.xlsx`.

---

## Roles and pages

| Page            | Route                  | Access     | Description                                                               |
| --------------- | ---------------------- | ---------- | ------------------------------------------------------------------------- |
| Home            | `/`                    | everyone   | Top-stories slider, article grid, search, category filter, sorting        |
| Search          | `/search`              | everyone   | Text and date-range search with a non-blocking transition                 |
| Article         | `/news/:id`            | everyone   | Full article; saving requires sign-in                                     |
| Sign in         | `/login`               | everyone   | Email + password, Google, pending-save handling                           |
| Register        | `/register`            | everyone   | Strength meter and rule checklist                                         |
| Forgot password | `/forgot-password`     | everyone   | Requests a 6-digit code                                                   |
| Reset password  | `/reset-password`      | everyone   | Code + new password                                                       |
| Google callback | `/oauth-callback`      | everyone   | Reads the token from the URL fragment and removes it from the address bar |
| Profile         | `/profile`             | signed in  | Saved news, profile editing, own news (journalist)                        |
| New article     | `/journalist/new`      | JOURNALIST | Editor with picture and rights confirmation                               |
| Edit article    | `/journalist/edit/:id` | JOURNALIST | Same editor for an own article                                            |
| Admin           | `/admin`               | ADMIN      | Tabs: users · journalist statistics · news moderation (`?tab=`)           |
| Any other URL   | `*`                    | everyone   | Falls back to the home page                                               |

The navigation bar shows Home, Search and Profile for everyone, plus "Write" for journalists and "Admin" for
administrators. Login and Register are reached from the form footers.

---

## Images: upload, crop, resize

Journalists upload an article picture (16:9) and a profile photo (round). The flow is the same for both:

1. **Choose a file.** Only JPEG, PNG and WebP up to 8 MB are accepted (`utils/prepareImage.ts`).
2. **Choose what is visible.** A dialog (`components/ImageCropper`) shows the whole picture with everything
   outside the frame dimmed and a rule-of-thirds grid inside it. Drag the picture (or use the arrow keys),
   zoom with the slider or the mouse wheel. What is inside the frame is exactly what is saved. The dialog
   opens only when a new file is chosen, and Escape cancels it.
3. **Resize and encode.** The chosen part is cut out on a canvas and saved as JPEG: 1280 px wide for articles,
   256 × 256 px for avatars; transparent PNGs get a white background.
4. **Upload.** The file goes to `POST /images` (the mock backend stores a `data:` URL instead). The server
   validates the file again — client checks are convenience, not the security boundary.

The crop geometry lives in `components/ImageCropper/cropMath.ts` as pure functions with their own tests.
Browsers without canvas support fall back to uploading the original file.

---

## Top-stories slider

`components/NewsSlider` shows the newest news (up to 7, chosen by `pickTopStories` in
`pages/HomePage/homeHelpers.ts`) above the search bar. It is hidden while a search, a date or a category filter is
active, so it never competes with the results.

- **Seamless motion.** One rail moves and the slides sit still inside it, so the picture is a single layer;
  neighbouring slides also overlap by a few pixels, so a fractional pixel position can never leave a hairline
  between two photos. The loop has no rewinding: after the last slide the first one slides in.
- **Rhythm.** Glide in, the progress bar of the slide fills, glide to the next slide, the next bar fills.
  Defaults: `interval` 4500 ms (bar), `transition` 1800 ms (glide) — both are props of `NewsSlider`.
- **Autoplay** is a plain timer that pauses on hover, focus, drag, in a background tab and with the pause button,
  and resumes with the time it had left (WCAG 2.2.2).
- **Input.** Swipe or drag, left / right arrow keys, arrow buttons and clickable progress segments.
- **Layout that never jumps.** Date, headline, excerpt and button have fixed heights (3 and 2 lines, clamped with
  an ellipsis), so they sit in the same place on every slide; the "Read" button has a fixed size in both languages.
- **Accessibility.** `aria-roledescription="carousel"` and `"slide"`, only the active slide is focusable, the
  slider is exempt from the global `prefers-reduced-motion` reset (`data-motion="allow"` in `global.css`) because
  its motion is the feature; it has an explicit pause button instead.
- **Photos** are never lazy-loaded (a lazy photo inside an `overflow: hidden` track would arrive late) and are
  pre-decoded on mount.

---

## Architecture

```
UI (pages, components, forms)
   │  uses
   ▼
hooks/   — state and behaviour: useLoginForm, useSearch, useArticleEditor, …
   │  call
   ▼
services/ — one interface per domain; each has a mock and a real (Axios) implementation
   │  validated by
   ▼
schemas/  — Zod schemas; the single source of truth for runtime checks and types
```

| Principle             | Where                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| Single responsibility | One concern per file: `useSaveArticle` saves, `useSearch` filters, `CardImage` renders an image     |
| Open / closed         | Services are interfaces; the mock and the API are swapped by `config.USE_MOCK`, hooks do not change |
| Dependency inversion  | Hooks depend on service interfaces, never on Axios or `localStorage` directly                       |
| DRY                   | Shared form primitives (`FormInput`, `PasswordInput`), one `useValidation`, one `api` client        |

**React 19 features in use:** `useOptimistic` (instant save feedback), `useTransition` (non-blocking search),
`lazy` + `Suspense` (one chunk per route), an `ErrorBoundary` that resets on every navigation, `AbortController`
in data hooks (stale requests are cancelled on unmount and language change), `StrictMode` in development.

**Code splitting** (`vite.config.ts`): `vendor-react`, `vendor-utils` (axios, zod), `vendor-ui` (lucide),
`vendor-crypto` (bcrypt-ts), the app shell, and one lazy chunk per page. The Excel library is imported only
when the export button is used.

**Pending save.** If an unauthenticated user presses "Save", the article is stored in `sessionStorage`
(`bp_pending_save`), the user is sent to `/login`, and after a successful sign-in or registration
`AuthProvider` validates and saves it automatically.

---

## Internationalisation

All user-visible text comes from `src/i18n/translations.ts`; there are no hard-coded UI strings.

```tsx
const {t, locale, setLocale} = useLocale();
<h1>{t.home.heading}</h1>;
<button onClick={() => setLocale("en")}>EN</button>;
```

- The `uk` dictionary is typed as `typeof en`, so a missing key is a **compile-time error**; a test also
  checks key parity and non-empty values.
- The locale is persisted in `localStorage` (`bp_locale`).
- Validators return **keys** (`"invalidEmail"`), and `useValidation` resolves them in the active language.
- Services return **error codes** (`wrong_password`, `rate_limit:5`, …) and `utils/resolveAuthError.ts`
  turns them into localised messages.
- News content exists in both languages (16 demo articles, 8 categories plus "All" in each language). The news list is requested
  with the active locale (`Accept-Language` on the real API), re-fetched when the language changes, and the
  active category resets to the language-specific "All" so a stale category never filters the new list.
- Dates are formatted with cached `Intl.DateTimeFormat` instances per locale (`uk-UA` / `en-US`).

---

## Runtime validation (Zod)

Every piece of external data (API responses, `localStorage`, `sessionStorage`) is validated before it enters
application state.

```
src/schemas/
├── article.schema.ts    Article, ArticlesArray, pending-save payload, sort order
├── auth.schema.ts       Auth result, reset record
├── cabinet.schema.ts    Journalist / admin payloads (own news, users, statistics)
├── user.schema.ts       User, Role, stored user (strict object)
├── storage.schema.ts    Saved-articles storage
└── index.ts             Barrel export
```

TypeScript types are derived with `z.infer`, so changing a schema updates runtime checks and static types
together. Zod 4 detects whether `eval` is allowed and falls back automatically, so the CSP needs no
`'unsafe-eval'`.

---

## Security

The frontend is defence in depth; **the backend must independently validate every input and enforce rate
limits**.

| Threat                         | Mitigation                                                                                                                                                                            | Where                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| XSS                            | CSP `script-src 'self' 'unsafe-inline'` (inline is needed only for the SPA redirect), React escaping, `sanitize.ts` strips HTML, Zod drops unknown fields                             | `index.html`, `utils/sanitize.ts`                   |
| Dangerous input                | `inputGuard.ts` rejects script/URI patterns, SQL probes and payloads over 4 096 bytes before they reach the API                                                                       | `security/inputGuard.ts`                            |
| CSRF                           | Not applicable: no cookies. The JWT travels in the `Authorization` header, which a foreign site cannot attach                                                                         | `services/api.ts`                                   |
| Brute-force sign-in            | `rateLimiter.ts` blocks after 5 failed attempts for 15 minutes and returns the code `rate_limit:N`; the backend limits too                                                            | `security/rateLimiter.ts`                           |
| Session handling               | A `401` on a request that carried the token clears credentials and signs the user out; `sessionGuard.ts` binds the stored session to a per-tab key and syncs sign-out across tabs     | `services/api.ts`, `security/sessionGuard.ts`       |
| Token in the URL               | The Google token arrives in the URL fragment and is removed from the address bar immediately                                                                                          | `pages/OAuthCallbackPage`                           |
| Password leakage               | Real API: plain password over HTTPS, hashed on the server. Mock mode: `bcrypt(sha256(password))` in `localStorage` (demo only). `z.strictObject` rejects stored users with extra keys | `services/authService.ts`, `schemas/user.schema.ts` |
| Demo credentials in production | `VITE_MOCK_*` values are blanked from builds that use the real backend                                                                                                                | `vite.config.ts`                                    |
| Information leakage            | Services return error codes, not internals; `logger.ts` is silent in production                                                                                                       | `utils/resolveAuthError.ts`, `utils/logger.ts`      |
| Malicious uploads              | Type and size are checked, the picture is re-encoded to JPEG on a canvas; the server validates again                                                                                  | `utils/prepareImage.ts`                             |
| Spreadsheet formula injection  | CSV cells starting with `= + - @` are neutralised                                                                                                                                     | `utils/exportTable.ts`                              |
| Unsafe links                   | Source URLs are validated as http/https and open with `noopener noreferrer`                                                                                                           | `pages/NewsDetailPage/SourceLink.tsx`               |
| Other browser features         | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` blocks camera, microphone, geolocation, payment                           | `index.html`                                        |

**Clickjacking:** `frame-ancestors` is ignored inside a `<meta>` CSP, so deliver `X-Frame-Options: DENY` and
`Content-Security-Policy: frame-ancestors 'none'` as HTTP headers on the server. (GitHub Pages cannot set
headers.)

---

## Performance and accessibility

**Performance**

- Per-route code splitting and stable vendor chunks that cache independently.
- Lucide icons are imported individually (tree-shaken).
- Card images use `loading="lazy"` and `decoding="async"`; the first card is eager for LCP; `aspect-ratio`
  prevents layout shift; broken images fall back to a placeholder.
- `useTransition` keeps search input responsive; `useMemo` avoids needless re-filtering; the admin user search is debounced.
- Large pictures are shrunk on the client before upload.
- `preconnect` for Google Fonts; `AbortController` cancels in-flight requests.

**Accessibility**

- `prefers-reduced-motion` disables animations globally; only the top-stories slider (which has a pause button) is exempt.
- The scrollbar is restyled to match the site (square thumb with the accent colour and a 2 px border); Firefox gets the colour and a thin width only.
- Interactive elements meet the 44 px touch-target guideline; `safe-area-inset-*` padding for notched devices.
- Visible `:focus-visible` rings; the password toggle exposes `aria-pressed` and a localised `aria-label`.
- Forms use `aria-invalid`, `aria-describedby` and `role="alert"` for errors; the reset-code field has
  `autocomplete="one-time-code"`.
- The picture cropper is a labelled dialog that can be operated with the keyboard (arrow keys, Escape).
- The slider is a labelled carousel: pause button, keyboard arrows, focusable active slide only.

---

## Testing

**65 test files · 658 tests** — run with `npm test`.

| Area                                | What is covered                                                                                                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `schemas`                           | Valid, invalid and edge cases for every Zod schema                                                                                                                                   |
| `utils`                             | Validation rules and strength levels, sanitising, article markup, date formatting, image preparation, CSV/Excel export, hashing, initials                                            |
| `security`                          | Input guard (XSS, SQL probes, size), rate limiter (lockout, timing), session guard                                                                                                   |
| `services`                          | Axios client (Bearer only on protected routes, `Accept-Language`, 401 → sign-out), error mapping, real-API auth flows                                                                |
| `hooks`                             | Login, register, profile, search, sort, save/unsave, auth sync, Google login                                                                                                         |
| `forms`                             | Login, register, profile forms, password field, strength hint, text field                                                                                                            |
| `components`                        | News card and its image, news grid, top-stories slider, rich-text field (markup, alignment), toast, sort control, error boundary, spinner, author badge, image picker, crop geometry |
| `pages`                             | Home helpers (category filter, top stories), category filter, article page and body, source link, profile, own-news table, admin, editor, reset password, OAuth callback             |
| `router`                            | Role guards                                                                                                                                                                          |
| `i18n`, `mock`, `context`, `config` | Locale provider, EN/UK key parity, mock backend, demo-account rules and seed migration, local-user reader, configuration                                                             |

Conventions: components are tested through roles, labels and text (never hashed CSS-module class names);
shared render helpers live in `src/tests/testHelpers.tsx`.

---

## Code quality

| Command                | Purpose                                                  |
| ---------------------- | -------------------------------------------------------- |
| `npm run typecheck`    | Strict TypeScript, no emit                               |
| `npm run lint`         | ESLint (`typescript-eslint`, React Hooks, React Refresh) |
| `npm run format`       | Prettier, writes changes                                 |
| `npm run format:check` | Prettier, check only                                     |
| `npm test`             | Vitest, all tests once                                   |

Prettier is configured in [`.prettierrc`](./.prettierrc): indentation with tabs, no spaces inside object
braces (`{a, b}`) and the closing `>` of a multi-line JSX tag on the last attribute line. Everything else uses
Prettier defaults. `.prettierignore` excludes `dist`, `coverage`, `package-lock.json` and local `.env` files.

Run all checks before pushing:

```bash
npm run typecheck && npm run lint && npm run format:check && npm test
```

---

## Project structure

### Folder map

| Folder            | Responsibility                                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/` | Reusable UI: header, news card and grid, top-stories slider, rich-text field, toast, sort control, image picker and cropper, `ui/` atoms |
| `src/forms/`      | Login, register, profile and password-reset forms, plus `shared/` inputs and buttons                                                     |
| `src/pages/`      | One folder per route: home, search, article, profile, editor, admin, password pages, callback                                            |
| `src/hooks/`      | Behaviour: form logic, news loading, search, sort, saving, auth sync                                                                     |
| `src/services/`   | Data access: one interface per domain with a mock and a real (Axios) implementation                                                      |
| `src/schemas/`    | Zod schemas, the single source of truth for runtime checks and types                                                                     |
| `src/context/`    | Auth provider, auth context, readers for stored user and saved articles                                                                  |
| `src/security/`   | Input guard, rate limiter, session guard                                                                                                 |
| `src/i18n/`       | EN and UK dictionaries, locale provider                                                                                                  |
| `src/mock/`       | Mock backend: users, news store, bilingual demo news, delay                                                                              |
| `src/router/`     | `PrivateRoute` and `RoleRoute` guards                                                                                                    |
| `src/utils/`      | Validation, sanitising, article markup, dates, image preparation, exports, logger, error resolver                                        |
| `src/styles/`     | `global.css`: design tokens, reset, buttons, shared layouts                                                                              |
| `src/tests/`      | Vitest setup and shared render helpers                                                                                                   |

### Full tree

Test files (`*.test.ts` / `*.test.tsx`) and CSS Modules (`*.module.css`) sit next to the code they belong to.
`node_modules/`, `dist/` and `coverage/` are generated and not shown.

```
Bugle-Planet/
├── public/
│   └── favicon.svg                                               # Site icon (404.html is generated at build time)
│
├── src/
│   ├── components/
│   │   ├── ArticleLayout/
│   │   │   ├── ArticleLayout.module.css
│   │   │   └── ArticleLayout.tsx                                 # Back-button wrapper for article-like pages
│   │   │
│   │   ├── AuthLayout/
│   │   │   ├── AuthLayout.module.css
│   │   │   └── AuthLayout.tsx                                    # Centred card shell for all auth pages
│   │   │
│   │   ├── AuthorBadge/
│   │   │   ├── AuthorBadge.module.css
│   │   │   ├── AuthorBadge.test.tsx
│   │   │   └── AuthorBadge.tsx                                   # Author photo (or initials) + name
│   │   │
│   │   ├── ErrorBoundary/
│   │   │   ├── ErrorBoundary.test.tsx
│   │   │   └── ErrorBoundary.tsx                                 # Class boundary; resets on every navigation
│   │   │
│   │   ├── Header/
│   │   │   ├── Header.module.css
│   │   │   ├── Header.tsx                                        # Top bar, logo, language switcher, navigation
│   │   │   ├── Logo.tsx                                          # Brand logo link
│   │   │   ├── Navigation.roles.test.tsx
│   │   │   ├── Navigation.tsx                                    # Home · Search · Profile (+ Write / Admin by role)
│   │   │   └── TopBar.tsx                                        # Date and city strip above the logo
│   │   │
│   │   ├── ImageCropper/
│   │   │   ├── cropMath.test.ts
│   │   │   ├── cropMath.ts                                       # Pure crop geometry (pan, zoom, clamp, visible region)
│   │   │   ├── ImageCropper.module.css
│   │   │   └── ImageCropper.tsx                                  # Drag / zoom dialog: choose the visible part of a picture
│   │   │
│   │   ├── ImagePicker/
│   │   │   ├── ImagePicker.module.css
│   │   │   ├── ImagePicker.test.tsx
│   │   │   └── ImagePicker.tsx                                   # File chooser with preview, opens the cropper
│   │   │
│   │   ├── LanguageSwitcher/
│   │   │   ├── LanguageSwitcher.module.css
│   │   │   └── LanguageSwitcher.tsx                              # UA / EN toggle, persisted in localStorage
│   │   │
│   │   ├── Layout/
│   │   │   └── Layout.module.css                                 # App shell styles (wrapper, main, footer)
│   │   │
│   │   ├── NewsCard/
│   │   │   ├── CardActions.tsx                                   # Save / unsave button
│   │   │   ├── CardImage.test.tsx
│   │   │   ├── CardImage.tsx                                     # Lazy image with CLS-safe aspect ratio; neutral placeholder when there is no picture
│   │   │   ├── CardMeta.tsx                                      # Category badge + localised date
│   │   │   ├── CardTitle.tsx                                     # Card heading
│   │   │   ├── NewsCard.module.css
│   │   │   ├── NewsCard.test.tsx
│   │   │   └── NewsCard.tsx                                      # News card composition (author line pinned to the bottom)
│   │   │
│   │   ├── NewsGrid/
│   │   │   ├── NewsGrid.module.css                               # Equal-width cards, incomplete last row centred (1 / 2 / 3 columns)
│   │   │   ├── NewsGrid.test.tsx
│   │   │   └── NewsGrid.tsx                                      # Card grid wrapper used by the home and search pages
│   │   │
│   │   ├── NewsSlider/
│   │   │   ├── NewsSlider.module.css                             # Rail, overlapping slides, fixed text geometry, progress bars
│   │   │   ├── NewsSlider.test.tsx
│   │   │   └── NewsSlider.tsx                                    # Top-stories carousel: seamless loop, timer autoplay, swipe, keys
│   │   │
│   │   ├── RichTextField/
│   │   │   ├── RichTextField.module.css
│   │   │   ├── RichTextField.test.tsx
│   │   │   ├── RichTextField.tsx                                 # Article editor text field (Tiptap): toolbar, markdown shortcuts, paste from Word
│   │   │   ├── richTextMarkup.test.ts
│   │   │   ├── richTextMarkup.ts                                 # Editor document ⇄ stored plain text with a tiny markup (never HTML)
│   │   │   ├── textAlign.test.ts
│   │   │   └── textAlign.ts                                      # Left / centre / right / justify extension, written in-house
│   │   │
│   │   ├── SortControl/
│   │   │   ├── SortControl.module.css
│   │   │   ├── SortControl.test.tsx
│   │   │   └── SortControl.tsx                                   # Ascending / descending date sort (fixed width)
│   │   │
│   │   ├── Toast/
│   │   │   ├── Toast.module.css
│   │   │   ├── Toast.test.tsx
│   │   │   └── Toast.tsx                                         # Success / error notification
│   │   │
│   │   └── ui/
│   │       ├── Badge.tsx                                         # Atom: category badge (long names are truncated with an ellipsis)
│   │       ├── ImagePlaceholder.module.css
│   │       ├── ImagePlaceholder.tsx                              # Atom: neutral stand-in for a missing or broken news picture
│   │       ├── Spinner.test.tsx
│   │       └── Spinner.tsx                                       # Atom: accessible loading spinner
│   │
│   ├── context/
│   │   ├── authContext.ts                                        # AuthContext value type and context object
│   │   ├── AuthProvider.tsx                                      # Session state, saved articles, pending-save handling
│   │   ├── popPendingArticle.ts                                  # Reads and clears bp_pending_save
│   │   ├── readLocalUser.test.ts
│   │   ├── readLocalUser.ts                                      # Reads and Zod-validates bp_user
│   │   └── readSavedArticles.ts                                  # Reads and Zod-validates saved articles
│   │
│   ├── forms/
│   │   ├── EditProfileForm/
│   │   │   ├── CurrentPasswordField.tsx                          # Current password (asked only when one exists)
│   │   │   ├── EditProfileForm.module.css
│   │   │   ├── EditProfileForm.test.tsx
│   │   │   ├── EditProfileForm.tsx                               # Profile form: only changed fields are sent
│   │   │   ├── JournalistFields.tsx                              # Full name and photo (journalists only)
│   │   │   ├── NicknameField.tsx                                 # Nickname input
│   │   │   ├── ProfileFormActions.tsx                            # Save / Cancel row
│   │   │   └── ProfilePasswordField.tsx                          # Optional new password
│   │   │
│   │   ├── ForgotPasswordForm/
│   │   │   ├── CodeSentNotice.tsx                                # “Code was e-mailed” notice
│   │   │   ├── DevCodeNotice.tsx                                 # Shows the code on screen (mock / dev)
│   │   │   ├── ForgotPasswordForm.module.css
│   │   │   └── ResetCodeDisplay.tsx                              # “Code delivered” screen
│   │   │
│   │   ├── LoginForm/
│   │   │   ├── LoginForm.module.css
│   │   │   ├── LoginForm.test.tsx
│   │   │   ├── LoginForm.tsx                                     # Sign-in form with Google button
│   │   │   ├── LoginFormFooter.tsx                               # Forgot password / create account links
│   │   │   └── ResetSuccessBanner.tsx                            # Shown after a successful reset
│   │   │
│   │   ├── RegisterForm/
│   │   │   ├── RegisterForm.test.tsx
│   │   │   └── RegisterForm.tsx                                  # Registration with strength meter
│   │   │
│   │   └── shared/
│   │       ├── FormError.tsx                                     # Error banner above a form
│   │       ├── FormInput.test.tsx
│   │       ├── FormInput.tsx                                     # Labelled input with aria-invalid / describedby
│   │       ├── forms.module.css                                  # Shared form styles
│   │       ├── GoogleLoginButton.tsx                             # Starts the Google OAuth2 redirect
│   │       ├── PasswordInput.test.tsx
│   │       ├── PasswordInput.tsx                                 # Password field with show / hide toggle
│   │       ├── PasswordStrengthHint.module.css
│   │       ├── PasswordStrengthHint.test.tsx
│   │       ├── PasswordStrengthHint.tsx                          # Strength bar and rule checklist
│   │       └── SubmitButton.tsx                                  # Submit button with pending state
│   │
│   ├── hooks/
│   │   ├── useArticleActions.test.ts
│   │   ├── useArticleActions.ts                                  # Save / unsave actions used by AuthProvider
│   │   ├── useArticleEditor.ts                                   # State and rules of the news editor
│   │   ├── useAsyncData.ts                                       # Generic loader: abort, reload, error state
│   │   ├── useAuth.ts                                            # Access to the auth context
│   │   ├── useAuthSync.test.tsx
│   │   ├── useAuthSync.ts                                        # Keeps state, storage and other tabs in sync
│   │   ├── useDebounce.ts                                        # Debounced value
│   │   ├── useEditProfileForm.test.tsx
│   │   ├── useEditProfileForm.ts                                 # Edit-profile form logic
│   │   ├── useForgotPasswordForm.ts                              # Forgot-password form logic
│   │   ├── useLogin.ts                                           # Login with rate limiting
│   │   ├── useLoginForm.google.test.tsx
│   │   ├── useLoginForm.test.tsx
│   │   ├── useLoginForm.ts                                       # Login form logic, Google redirect
│   │   ├── useNews.ts                                            # Article list, re-fetched on language change
│   │   ├── useNewsDetail.ts                                      # Single article by route id
│   │   ├── useProfilePage.ts                                     # Profile saving and toast
│   │   ├── useRegister.ts                                        # Registration with session creation
│   │   ├── useRegisterForm.test.tsx
│   │   ├── useRegisterForm.ts                                    # Register form logic
│   │   ├── useResetPasswordForm.ts                               # Reset-password form logic
│   │   ├── useSaveArticle.ts                                     # Optimistic save toggle (useOptimistic)
│   │   ├── useSearch.test.ts
│   │   ├── useSearch.ts                                          # Text + date filter (useTransition)
│   │   ├── useSort.test.ts
│   │   ├── useSort.ts                                            # Generic sorting
│   │   ├── useTokenLogin.ts                                      # Completes the Google sign-in with a token
│   │   ├── useUpdateUser.ts                                      # Profile update call + error translation
│   │   ├── useValidation.test.tsx
│   │   └── useValidation.ts                                      # Field validation resolved to the active language
│   │
│   ├── i18n/
│   │   ├── LocaleContext.test.tsx
│   │   ├── LocaleContext.tsx                                     # LocaleProvider and useLocale()
│   │   ├── translations.test.ts
│   │   └── translations.ts                                       # EN + UK dictionaries (single source of truth)
│   │
│   ├── mock/
│   │   ├── cabinet.test.ts
│   │   ├── mockArticles.ts                                       # Demo news + journalists’ news, localised
│   │   ├── mockDelay.ts                                          # Artificial latency of the mock backend
│   │   ├── mockStore.ts                                          # Mock news storage, view counters, saved ids
│   │   ├── mockUsers.ts                                          # Mock user database in localStorage
│   │   ├── newsData.ts                                           # 16 articles × 2 languages, category lists
│   │   ├── noDemoAccounts.test.ts
│   │   └── seedNoImages.test.ts
│   │
│   ├── pages/
│   │   ├── AdminPage/
│   │   │   ├── AdminPage.module.css
│   │   │   ├── AdminPage.test.tsx
│   │   │   ├── AdminPage.tsx                                     # Admin shell with tabs (?tab=)
│   │   │   ├── JournalistsTab.tsx                                # Journalist statistics + CSV / Excel export
│   │   │   ├── NewsTab.tsx                                       # News moderation (take down)
│   │   │   └── UsersTab.tsx                                      # Users: role selector, block / unblock
│   │   │
│   │   ├── ArticleEditorPage/
│   │   │   ├── ArticleEditorPage.module.css
│   │   │   ├── ArticleEditorPage.test.tsx
│   │   │   └── ArticleEditorPage.tsx                             # Create / edit a news item
│   │   │
│   │   ├── ForgotPasswordPage/
│   │   │   └── ForgotPasswordPage.tsx                            # Request a reset code
│   │   │
│   │   ├── HomePage/
│   │   │   ├── CategoryFilter.module.css
│   │   │   ├── CategoryFilter.test.tsx
│   │   │   ├── CategoryFilter.tsx                                # Category buttons
│   │   │   ├── HomeError.tsx                                     # Load-error state
│   │   │   ├── HomeGrid.tsx                                      # Card grid (uses NewsGrid)
│   │   │   ├── homeHelpers.test.ts
│   │   │   ├── homeHelpers.ts                                    # filterByCategory (locale-aware “All”), pickTopStories
│   │   │   ├── HomeLoading.tsx                                   # Loading state
│   │   │   ├── HomePage.module.css
│   │   │   ├── HomePage.tsx                                      # Home: slider, grid, search, filter, sort
│   │   │   ├── HomeResultCount.tsx                               # “Found N articles” label
│   │   │   └── HomeSearchBar.tsx                                 # Search (with reset inside the field) + date toolbar
│   │   │
│   │   ├── NewsDetailPage/
│   │   │   ├── ArticleBody.test.tsx
│   │   │   ├── ArticleBody.tsx                                   # Renders the stored article text: headings, lists, emphasis, alignment
│   │   │   ├── ArticleMeta.tsx                                   # Author, date, view counter
│   │   │   ├── DetailLoading.tsx                                 # Loading state
│   │   │   ├── DetailNotFound.tsx                                # Not-found state
│   │   │   ├── NewsDetailPage.module.css
│   │   │   ├── NewsDetailPage.test.tsx
│   │   │   ├── NewsDetailPage.tsx                                # Full article page
│   │   │   ├── parseBlocks.ts                                    # Earlier block parser; not imported anywhere (superseded by utils/articleMarkup.ts)
│   │   │   ├── SaveButton.tsx                                    # Save / saved button
│   │   │   ├── SourceLink.test.tsx
│   │   │   └── SourceLink.tsx                                    # Credit + link for imported news
│   │   │
│   │   ├── OAuthCallbackPage/
│   │   │   ├── OAuthCallbackPage.test.tsx
│   │   │   └── OAuthCallbackPage.tsx                             # Reads #token, cleans the URL, signs in
│   │   │
│   │   ├── ProfilePage/
│   │   │   ├── MyNewsTable.module.css
│   │   │   ├── MyNewsTable.test.tsx
│   │   │   ├── MyNewsTable.tsx                                   # Journalist’s own news with views
│   │   │   ├── ProfileInfo.module.css
│   │   │   ├── ProfileInfo.test.tsx
│   │   │   ├── ProfileInfo.tsx                                   # Name, avatar, edit and sign-out buttons
│   │   │   ├── ProfilePage.module.css
│   │   │   ├── ProfilePage.tsx                                   # Profile: saved news, editing, own news
│   │   │   ├── SavedArticleItem.tsx                              # One saved article row
│   │   │   ├── SavedArticlesEmpty.tsx                            # Empty state
│   │   │   ├── SavedArticlesList.module.css
│   │   │   ├── SavedArticlesList.tsx                             # Saved articles list
│   │   │   ├── SetPasswordNotice.module.css
│   │   │   ├── SetPasswordNotice.test.tsx
│   │   │   └── SetPasswordNotice.tsx                             # “Create a password” banner (Google accounts)
│   │   │
│   │   ├── ResetPasswordPage/
│   │   │   ├── ResetPasswordPage.test.tsx
│   │   │   └── ResetPasswordPage.tsx                             # Code + new password
│   │   │
│   │   └── SearchPage/
│   │       ├── SearchFilters.tsx                                 # Search inputs (reset button inside the field)
│   │       ├── SearchPage.module.css
│   │       ├── SearchPage.tsx                                    # Search page with transition
│   │       └── SearchResults.tsx                                 # Result list and counters
│   │
│   ├── router/
│   │   ├── PrivateRoute.tsx                                      # Requires sign-in
│   │   ├── RoleRoute.test.tsx
│   │   └── RoleRoute.tsx                                         # Requires one of the given roles
│   │
│   ├── schemas/
│   │   ├── article.schema.ts                                     # Article, list, pending-save payload
│   │   ├── auth.schema.ts                                        # Auth results, API user, reset response
│   │   ├── cabinet.schema.ts                                     # Journalist and admin payloads
│   │   ├── index.ts                                              # Barrel export
│   │   ├── schemas.test.ts
│   │   ├── storage.schema.ts                                     # Saved-articles storage
│   │   └── user.schema.ts                                        # User, Role, strict stored user
│   │
│   ├── security/
│   │   ├── inputGuard.test.ts
│   │   ├── inputGuard.ts                                         # Rejects script / URI / SQL probes and big payloads
│   │   ├── rateLimiter.test.ts
│   │   ├── rateLimiter.ts                                        # 5 failed sign-ins → 15 min lockout
│   │   ├── sessionGuard.test.ts
│   │   └── sessionGuard.ts                                       # Per-tab session signature, cross-tab sign-out
│   │
│   ├── services/
│   │   ├── adminService.ts                                       # Users, statistics, moderation (mock + API)
│   │   ├── api.test.ts
│   │   ├── api.ts                                                # Axios client: Bearer, Accept-Language, 401 handling
│   │   ├── apiError.test.ts
│   │   ├── apiError.ts                                           # ApiError with machine-readable code
│   │   ├── authService.api.test.ts
│   │   ├── authService.ts                                        # Login, register, reset, profile (mock + API)
│   │   ├── emailService.ts                                       # EmailJS reset letters (mock mode)
│   │   ├── imageService.ts                                       # Picture upload (POST /images)
│   │   ├── journalistService.ts                                  # Journalist’s own news CRUD (mock + API)
│   │   ├── newsService.ts                                        # Article list / detail, locale-aware
│   │   ├── savedArticlesService.ts                               # Saved articles CRUD
│   │   └── storage.ts                                            # Typed localStorage wrapper for auth data
│   │
│   ├── styles/
│   │   └── global.css                                            # Design tokens, reset, custom scrollbar, buttons, shared layouts
│   │
│   ├── tests/
│   │   ├── setup.ts                                              # jest-dom matchers
│   │   └── testHelpers.tsx                                       # Shared render helpers
│   │
│   ├── utils/
│   │   ├── articleMarkup.test.ts
│   │   ├── articleMarkup.ts                                      # Article text markup: blocks, inline bold / italic, alignment markers
│   │   ├── exportTable.test.ts
│   │   ├── exportTable.ts                                        # CSV (BOM, formula-safe) and Excel export
│   │   ├── formatDate.test.ts
│   │   ├── formatDate.ts                                         # Cached Intl formatters per locale
│   │   ├── hashPassword.test.ts
│   │   ├── hashPassword.ts                                       # SHA-256 pre-hash (mock mode only)
│   │   ├── initials.test.ts
│   │   ├── initials.ts                                           # Initials for the avatar fallback
│   │   ├── journalistExport.ts                                   # Statistics → export tables
│   │   ├── logger.ts                                             # Silent in production
│   │   ├── prepareImage.test.ts
│   │   ├── prepareImage.ts                                       # Validate, crop and re-encode pictures
│   │   ├── resolveAuthError.ts                                   # Error code → localised message
│   │   ├── sanitize.test.ts
│   │   ├── sanitize.ts                                           # Text, e-mail, nickname sanitising and limits
│   │   ├── validation.test.ts
│   │   └── validation.ts                                         # Field validators and password strength
│   ├── App.tsx                                                   # Root: providers → routes, every page lazy-loaded, 404 → home
│   ├── config.test.ts
│   ├── config.ts                                                 # Environment-driven configuration (mock / API, timeouts, URLs)
│   ├── env.d.ts                                                  # Typed Vite environment variables
│   └── main.tsx                                                  # Entry point: global styles, StrictMode, createRoot
│
├── .env.example                                                  # Documented variables, safe to commit
├── .gitignore
├── .prettierignore                                               # Files Prettier skips
├── .prettierrc                                                   # Prettier options (tabs, no brace spacing)
├── eslint.config.js                                              # ESLint flat config
├── index.html                                                    # CSP + security meta tags, SPA redirect script
├── LICENSE                                                       # MIT
├── package-lock.json
├── package.json                                                  # Scripts and dependencies
├── README.md
├── tsconfig.json                                                 # Strict TypeScript options
└── vite.config.ts                                                # Chunks, CSP plugin, 404.html, env handling, Vitest
```

---

## Deployment (GitHub Pages)

1. Put the production values in `.env.production` (not committed):

   ```bash
   VITE_USE_MOCK=false
   VITE_API_URL=https://api.example.com/api
   VITE_BASE_PATH=/<repository>/
   ```

2. Publish:

   ```bash
   npm run deploy      # = npm run build && gh-pages -d dist
   ```

GitHub Pages serves `404.html` for unknown paths. The build generates it from `VITE_BASE_PATH` (a Vite plugin
in `vite.config.ts`): it redirects to the app root with the original URL encoded in the query string, and the
inline script in `index.html` restores it with `history.replaceState` before React Router mounts — no reload
and no flash of the home page. Remember to add the site's origin to the backend's CORS configuration.

---

## License

Released under the [MIT License](./LICENSE).
