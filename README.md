# Dire Transport

Frontend for the Dire Transport courier booking platform: Europe-wide courier booking, tracking, customer portal and admin panel.
The backend is built separately and plugs in through `src/lib/api/`.

Read [PROJECT_BRIEF.md](PROJECT_BRIEF.md) before working on this project. Every page follows [docs/DESIGN_GUIDELINES.md](docs/DESIGN_GUIDELINES.md).

## Getting started

Requires Node.js 22+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. You are redirected to your browser's language, e.g. `/de` or `/en`.

## Scripts

| Command                           | What it does                                                                                 |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Development server (Turbopack)                                                               |
| `npm run build`                   | Production build, then the placeholder check (blocking when `APP_ENV=production`)            |
| `npm run start`                   | Serve the production build                                                                   |
| `npm run lint`                    | ESLint (Next.js + Core Web Vitals rules)                                                     |
| `npm run typecheck`               | Generate route types, then `tsc`                                                             |
| `npm run format` / `format:check` | Prettier, with Tailwind class sorting                                                        |
| `npm run check:i18n`              | Fails if any language is missing translation keys                                            |
| `npm run check:placeholders`      | Lists `[TBD`, `[STAT`, `[CLIENT`, `PLACEHOLDER` markers                                      |
| `npm run check`                   | Lint, typecheck, format check and translation check together                                 |
| `npm run test:e2e`                | Playwright tests (run `npm run build` first)                                                 |
| `npm run test:responsive`         | No horizontal scrolling on any page at 12 widths, from 320 to 2560px                         |
| `npm run test:screens`            | Same, and saves full-page screenshots to `screenshots/`                                      |
| `npm run lighthouse`              | Lighthouse (mobile) on key pages; fails below 90 in any category (run after `npm run build`) |

## Project structure

```
messages/                 Translations, one JSON file per locale (en.json defines the keys)
docs/                     Living documents: open questions, image requests, claims register, decisions
scripts/                  CI checks
src/
  app/
    [locale]/             Root layout per language (/de, /en, …)
      (site)/             Public marketing pages, shared header and footer
      [...rest]/          Sends unknown paths to the translated 404 page
      not-found.tsx, error.tsx
    sitemap.ts, robots.ts
    globals.css           Design tokens (@theme) and base styles
  assets/fonts/           Self-hosted Inter (SIL OFL)
  components/ui/          Reusable primitives: Button, Container, Section, SkipLink, PlaceholderImage …
  config/                 Site config (company data, feature switches) and the planned route map
  i18n/                   next-intl routing, request config and locale-aware navigation
  lib/
    api/                  The only place that talks to the backend API
    seo/                  Metadata helpers (canonical, hreflang, Open Graph)
    utils/                cn() and other helpers
  proxy.ts                Language detection and redirects
```

Planned routes and route groups (`(booking)`, `(auth)`, `(portal)`, `(admin)`) are listed in `src/config/routes.ts`.

## Quality gates

- **Tests** (`tests/`): booking, tracking, auth, portal, admin, marketing, SEO, legal, theme, responsive (all pages × 12 widths, light + dark), axe accessibility (WCAG 2.2 AA tags, light + dark) and a zero third-party-requests check. `BROWSERS=all npm run test:e2e` adds Firefox and WebKit.
- **CI** (`.github/workflows/ci.yml`): checks → build → Playwright → Lighthouse. A production-build gate (placeholder check + no mock data) runs on `release-*` tags.
- **Mock data**: every API function in `src/lib/api/` is a typed mock until the backend exists; mocks refuse to run when `APP_ENV=production` without `API_BASE_URL`.

## Conventions

- **Links:** import `Link`, `redirect`, `useRouter` from `@/i18n/navigation`, never from `next/link` or `next/navigation`, so the language prefix is kept. Add new routes to `pathnames` in `src/i18n/routing.ts`.
- **Text:** no hard-coded UI text. Every string goes in `messages/*.json`, and keys are type-checked.
- **Styling:** use the design tokens (`bg-brand-strong`, `text-ink`, `rounded-card`, `text-h2`, `max-w-content` …) rather than raw values. Use `bg-brand-strong`, not `bg-brand`, behind white text (contrast).
- **Responsive:** mobile-first, from 320px to 2560px+. Wrap section content in `<Container>`. Test at 320, 360, 375, 390, 414, 768, 834, 1024, 1280, 1440, 1920 and 2560px, with no horizontal scrolling.
- **Accessibility:** WCAG 2.2 AA. Semantic HTML, one `<h1>` per page, real labels, visible focus, 24px minimum targets (44px for primary ones).
- **No third-party requests:** fonts, icons and libraries are bundled. No Google Fonts, Maps, reCAPTCHA, YouTube or analytics. The CSP enforces this.
- **No made-up facts:** use `[TBD: …]` / `[CLIENT: …]` placeholders and log them in `docs/OPEN_QUESTIONS.md`.
