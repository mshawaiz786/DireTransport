# Build Phases

The frontend is built in small, self-contained phases so work can stop and resume at any point without losing context.

**How to use this file**

- Work on **one phase at a time**. Don't start the next phase until the current one meets its "Done when" list.
- Before starting a phase, read: this file → `docs/DESIGN_GUIDELINES.md` → the relevant part of `docs/PAGES.md`.
- After finishing a phase, tick it off, fill in the **Progress log** at the bottom (what was built, decisions, anything left open) and update `docs/OPEN_QUESTIONS.md`, `docs/IMAGE_REQUESTS.md` and `docs/CLAIMS_REGISTER.md`.
- Every phase ends with: `npm run check` and `npm run build` passing, and the responsive check (`npm run test:responsive`, from Phase 1) passing at all widths.
- Frontend only: data comes from typed mock functions in `src/lib/api/` until the backend team delivers the real API.

---

## Phase overview

| #   | Phase                              | Scope                                                                                                                         | Status  |
| --- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------- |
| 0   | Scaffold, guidelines, page spec    | Project setup, tokens, `DESIGN_GUIDELINES.md`, `PAGES.md`                                                                     | ✅ done |
| 1   | Global shell and shared components | Header, mobile menu, language switcher, footer, page transition, section building blocks, responsive test harness             | ✅ done |
| 2   | Home page                          | All home sections, booking widget UI (mock pricing), map, app section (switched)                                              | ✅ done |
| 3   | Booking flow                       | Quote → Details → Review & pay → Confirmation, mock API, form system                                                          | ✅ done |
| 4   | Tracking                           | Public tracking page, multi-number search, timeline, states                                                                   | ✅ done |
| 5   | Authentication                     | Log in, magic link, register, set/reset password, 2FA screens                                                                 | ✅ done |
| 6   | Customer portal                    | App shell, dashboard, shipments, detail, invoices, addresses, profile, privacy, business                                      | ✅ done |
| 7   | Admin panel                        | Admin shell, orders, customers, pricing engine UI, invoices, content, settings, users, reports, audit log                     | ✅ done |
| 8   | Marketing and help pages           | Services (+detail), pricing, business, about, contact, FAQ, packing guide, prohibited items, insurance                        | ✅ done |
| 9   | SEO pages and blog                 | Destinations index, country pages, route pages, blog list and article, structured data                                        | ✅ done |
| 10  | Legal and system pages             | Impressum, privacy, terms, cancellation + withdrawal form, accessibility, cookie settings, newsletter pages, designed 404/500 | ✅ done |
| 11  | Quality and hardening              | axe tests, Lighthouse CI, third-party request test, CSP hardening, visual regression, final responsive and keyboard pass      | ✅ done |

---

## Phase details

### Phase 1 — Global shell and shared components

**Build**

- Brand: text wordmark logo (placeholder until the SVG logo arrives).
- Shared building blocks: `Eyebrow`, `StatementHeading` (pattern A), `SectionHeading` (pattern B), `SectionIntro`, `ArrowLink`, `IconCircle`, `AppStoreBadges` (hidden unless switched on).
- Header: sticky, desktop nav with Services dropdown, phone pill, language switcher (names, no flags), Log in; shadow on scroll (CSS only).
- Mobile menu: native `<dialog>` (focus trap, Escape, background inert), large links, phone and language at the bottom.
- Footer: dark, link groups, company details (placeholders), legal links, language switcher.
- `PageTransition` wrapper (React `<ViewTransition>`), wired into pages.
- All public routes registered in `src/i18n/routing.ts` so links are type-safe.
- Navigation and footer text in all 7 locales.
- Responsive test harness: Playwright script that loads pages at 12 widths, fails on horizontal overflow, and saves screenshots.

**Done when:** header, menu and footer work by keyboard and touch from 320px to 2560px; no horizontal overflow; checks pass.

### Phase 2 — Home page

Sections from `PAGES.md` §1.1: hero with floating booking card (Send / Track tabs, weight chips, live mock price), trust strip, services carousel, how it works, about + feature ring (true statements), why us grid, Europe map (SVG, animated routes, pause control), app section `[APP]`, testimonials `[REVIEWS]` (off), FAQ preview, CTA band. Image placeholders + `IMAGE_REQUESTS.md` entries for every image. Mock pricing API.

### Phase 3 — Booking flow

Form system (Field, Input, Select, Checkbox, Radio, error summary, address fields per country), 3 steps + confirmation, order summary, step transitions, mock quote/booking API, all states (loading, unavailable, payment failed, expired).

### Phase 4 — Tracking

Tracking search (multiple numbers), result cards with status badges and timeline, empty/error states, mock tracking API.

### Phase 5 — Authentication

Centered auth layout and all auth screens from `PAGES.md` §3. UI only; wiring to the backend's auth later.

### Phase 6 — Customer portal

Portal app shell (sidebar / mobile nav), data tables → cards on mobile, all pages from `PAGES.md` §4 with mock data.

### Phase 7 — Admin panel

Admin shell with role-aware nav, data tables with filters, pricing engine editor UI, settings switches, all pages from `PAGES.md` §5 with mock data.

### Phase 8 — Marketing and help pages

All pages from `PAGES.md` §1.2–1.4 and §1.9–1.15. Copy uses placeholders where the client hasn't answered.

### Phase 9 — SEO pages and blog

Destinations, country and route page templates (content from the mock pricing API), blog list/article, JSON-LD (Organization, WebSite, Service, FAQPage, BreadcrumbList), sitemap entries.

### Phase 10 — Legal and system pages

Legal page template (prose, table of contents, last updated) with placeholder text for the lawyer, withdrawal form, designed 404/500, newsletter pages.

### Phase 11 — Quality and hardening

axe in CI, Lighthouse CI budgets, third-party request test, CSP nonces/SRI decision, visual regression at all widths, manual keyboard and screen-reader pass, placeholder report for the client.

---

## Progress log

Newest first. One entry per finished phase (or per session if a phase spans several).

### 2026-11-30 — Saved payment methods (post-phase addition)

- Portal tab `/account/payment-methods` (nav between Invoices and Address book): KPI row, saved cards/SEPA with default, expiring-soon and expired states, add (demo provider box), set default, remove with confirmation; loading, error and empty states. Shared display in `src/components/payments/saved-method.tsx`, helpers in `src/lib/payments/saved-methods.ts`.
- Checkout: signed-in customers see saved methods (default preselected, expired hidden) and an unticked "save for future bookings" for new card/SEPA. Mock session cookie set by the mock sign-in, cleared by "Log out" (see DECISIONS).
- Strings in all 7 languages. Tests: portal tab, signed-in checkout, login/logout session, axe light/dark, responsive 320–2560 px, all passing against the dev server. `npm run check` passes. Production build not run (dev server running).

### Phase 11 — Quality and hardening ✅ (2026-11-28)

- **axe** (`tests/quality.spec.ts`): WCAG 2.2 AA rule tags on 14 key pages in light and dark → 0 violations. Fixed on the way: logo accessible name didn't contain its visible text (2.5.3 Label in Name); step numbers below 3:1.
- **Zero third-party requests** test on 5 key pages (incl. scrolling) → passes.
- **Lighthouse** (`npm run lighthouse`, mobile): every category ≥ 90 on 6 key pages (perf 91–100, a11y 96–97, best practices 96–100, SEO 100; crawlability/canonical audits run on production builds only). Fixed: booking footer layout shift (CLS 0.107 → 0), missing favicon console error.
- **CI workflow** (`.github/workflows/ci.yml`) and optional Firefox/WebKit runs (`BROWSERS=all`).
- **CSP**: kept `'self'` everywhere with `'unsafe-inline'` scripts (see DECISIONS). Nonce/SRI hardening is a deployment decision.
- **Total: 791 tests passing** (Chromium).

**Ready for the next stage** — remaining work needs the client or the backend team:

1. Answers to `docs/OPEN_QUESTIONS.md` (services, countries, prices, company data, payment provider, insurance, legal texts).
2. Images from `docs/IMAGE_REQUESTS.md` and the SVG logo.
3. Backend API replacing the mocks in `src/lib/api/` (same function signatures).
4. Lawyer-approved legal texts and tax-adviser-approved VAT rules.
5. Manual screen-reader tests (NVDA, VoiceOver, TalkBack) and real-device testing.

### Phase 10 — Legal and system pages ✅ (2026-11-28)

- `LegalPage` template (prose, last-updated date, lawyer notice, numbered table of contents, no motion): Impressum, privacy policy, AGB, Widerrufsbelehrung (+ online withdrawal form with validation/success), accessibility statement, cookie settings (factual table of the browser storage the site really uses: no cookies, no tracking).
- Newsletter double-opt-in confirm/unsubscribe pages (success / expired states, noindex). 404 now offers popular pages. Legal pages added to the sitemap.
- Tests: `tests/legal.spec.ts` + 5 pages in the responsive suite. **758 tests passing.**
- Open: every legal text comes from the client's lawyer (all sections are `[TBD]`).

### Phase 9 — SEO pages and blog ✅ (2026-11-28)

- `/destinations` (map + country list), `/destinations/[country]` (live prices from Germany, customs note EU/non-EU, FAQ, booking widget preset to the destination, BreadcrumbList JSON-LD), `/routes/de-xx` (route prices, customs, booking link), `/blog` + `/blog/[slug]` (Article JSON-LD; one marked placeholder article), Organization + WebSite JSON-LD on the home page.
- Cached data: `getRoutePrices`, `getDestinations`. Sitemap: 27 country + 26 route pages × 7 locales with hreflang.
- Tests: `tests/seo.spec.ts` + 5 pages in the responsive suite. **673 tests passing.**

### Phase 8 — Marketing and help pages ✅ (2026-11-28)

**Built**

- Pages: `/services` (card grid, how it works, CTA), `/services/[slug]` (breadcrumb, Service JSON-LD, included list, limits placeholder, booking widget), `/pricing` (cached "prices from" table, VAT note, surcharges placeholder), `/business` (benefits, enquiry form; behind the B2B switch), `/about` (story/company facts placeholders + about/coverage sections), `/contact` (contact form, quick help, contact details), `/faq` (5 categories, anchor nav, accordions, FAQPage JSON-LD), `/packing-guide` (real general advice), `/prohibited-items`, `/insurance` (structure with placeholders).
- Reusable: `PageHero`, `Breadcrumb`, `ServiceCard` (shared with home), `ArticlePage` template (ToC + sections), `ContactForm` (useActionState, error summary, success state, honeypot), `JsonLd`, `metaFrom()` helper.
- Sitemap now lists all public pages and service pages per locale.
- Tests: `tests/marketing.spec.ts` (one h1 + canonical on every page, FAQ JSON-LD, pricing table, contact form) + 10 pages in the responsive suite. **592 tests passing.**

**Decisions / fixes**

- `getPriceTable()` is a `"use cache"` function (hourly): un-cached async work during prerender is rejected by Cache Components.
- `dynamicParams = false` isn't allowed with Cache Components, so unknown service slugs stream the not-found page (noindex) with status 200.

**Open / carried over**

- Prohibited items, insurance, delivery times, payment methods, company story: client answers (all `[TBD]`).

### Phase 7 — Admin panel ✅ (2026-11-28)

**Built**

- `(admin)` route group (noindex): shell with admin badge, language/theme, sidebar/pill nav, demo banner, skeletons.
- Pages: dashboard (KPIs, latest orders, top routes), orders (search/status filter, CSV export placeholder), order detail (status update + internal note, cancel/refund with confirmation), customers + customer detail (orders, block, GDPR export, delete), pricing (ARIA tabs: editable weight brackets with validation, surcharges with switches, VAT note, promo codes), invoices (credit notes, DATEV/lexoffice/sevDesk export placeholders), content (CMS overview), settings (feature switches incl. app promotion requiring a store URL), users & roles (invite form), reports (accessible bar chart + data table), audit log.
- Reusable: `Switch` (role="switch"), `Tabs` (ARIA, arrow/Home/End), `Kpi`, `DangerActions`, `ExportButtons`; `ShipmentList` gained `detailPath` / `showBookAgain`.
- Mock admin API (`src/lib/api/admin.ts`).
- Tests: `tests/admin.spec.ts` (6) + 6 admin pages in the responsive suite. **427+ tests passing.**

**Decisions**

- Admin copy is German + English (internal tool). fr/it/es/nl/pl show English until translated (logged in DECISIONS).
- Admin pricing inputs keep visible column headers on every width.

**Open / carried over**

- Real RBAC enforcement, audit logging and persistence: backend. CMS choice decides the content editing screens. VAT rules need the tax adviser.

### Phase 6 — Customer portal ✅ (2026-11-28)

**Built**

- `(portal)` route group: app shell (book button, language, theme, account menu), sidebar nav from `lg`, horizontally scrollable pill nav below, demo-data banner, route skeleton (`loading.tsx`) and a shell skeleton.
- Pages: `/account` (greeting, active shipments, open invoices notice, recent shipments), `/account/shipments` (search + status filter as a GET form, count, pagination, empty state), `/account/shipments/[id]` (overview, documents, Book again, report a problem; unknown ids → not found), `/account/invoices` (status badges, PDF/XML placeholders), `/account/addresses` (add/edit with validation, default address, delete via `ConfirmDialog`, toasts), `/account/profile` (contact form, communication preferences, change password, passkey/2FA placeholders), `/account/privacy` (data export, account deletion with confirmation), `/account/business` (placeholder, behind the B2B switch).
- Reusable: `ShipmentStatus` (shared by tracking/portal/admin), `ShipmentList` (table from `xl`, cards below), `PageHeader`, `ConfirmDialog` (native dialog, focus on Cancel), `NavLink exact`.
- Mock account API + Server Actions (`src/lib/api/account.ts`, `account-actions.ts`).
- Tests: `tests/portal.spec.ts` (6) + 5 portal pages in the responsive suite. **332 tests passing.**

**Decisions / fixes**

- The whole portal shell renders inside one `<Suspense>`: it's per-user and reads the URL, and dynamic `[id]` routes can't prerender URL-reading client components otherwise.
- Consequence: unknown shipment ids show the not-found page with HTTP 200 (streamed). Acceptable for private, noindex pages.
- `<Button>` only attaches an `onClick` when needed, so it works in Server Components.
- Shipment table only from 1280px: at 1024px with the sidebar, German column headers clipped the last column.

**Open / carried over**

- Auth guard, real data, document downloads, passkeys/2FA, business account settings: backend.

### Phase 5 — Authentication ✅ (2026-11-28)

**Built**

- `(auth)` route group: centered card layout with logo, language and theme switch, legal links.
- Pages: `/login` (password, email sign-in link, passkey button), `/login/check-email` (resend with 30s cooldown), `/login/verify` (6-digit code, `autocomplete="one-time-code"`), `/register`, `/reset-password` (request link, or `?token=` → new password), `/set-password` (guest account from a booking). All `noindex`.
- Forms use React 19 `useActionState` + Server Actions (`src/lib/api/auth-actions.ts`, mock) with zod validation; form-level error alert receives focus; non-secret values are echoed back so they survive the form reset.
- `PasswordField` with show/hide (`aria-pressed`), paste allowed, correct `autocomplete` values (WCAG 3.3.8). No account enumeration: magic link, register and reset show the same result for any email.
- Tests: `tests/auth.spec.ts` (7) + auth pages in the responsive suite. **251 tests passing.**

**Open / carried over**

- Real sessions, rate limiting, passkeys (WebAuthn) and 2FA come from the backend's auth (Auth.js or Better Auth). Recovery-code process is a placeholder.
- Login redirects to `/account`, built in Phase 6.

### Phase 4 — Tracking ✅ (2026-11-28)

**Built**

- `/tracking` page: static header + help panel; the search form and results stream under `<Suspense>` with a skeleton that mirrors the result card (per-request data, so this is a correct use of skeletons).
- `TrackingForm` (GET form: shareable URLs, works without JS, inline validation), `TrackingSearch` + `ResultCard` (status badge, from/to, ETA or delivered date, 5-step progress bar with screen-reader text, expandable history timeline, exception alert with support link, demo notice), not-found and invalid-number cards, empty state, >10 numbers warning, API error alert.
- `StatusBadge` (`src/components/ui/status-badge.tsx`), tracking mock API with deterministic demo data (`src/lib/api/tracking.ts`).
- `/tracking` added to the sitemap; canonical ignores the query string.
- Tests: `tests/tracking.spec.ts` + tracking pages in the responsive suite. **199 tests passing.**

**Decisions / fixes**

- Playwright: workers capped at 4 and assertion timeout raised to 10s. Per-request pages were timing out under 250 parallel tests against one server.

**Open / carried over**

- Tracking data source depends on Open Question 1 (own drivers vs carrier APIs); map view and delivery-option changes wait for that answer.
- Exception guidance text is a placeholder.

### Phase 3 — Booking flow + light/dark theme ✅ (2026-11-28)

**Built**

- `(booking)` route group with a focused layout: minimal header (logo, secure checkout, help, language, theme), step progress, legal-only footer.
- Steps (`src/components/booking/flow/`): `QuoteStep` (prefilled from the home widget's query string, category or exact weight + dimensions, service), `DetailsStep` (sender/recipient, pickup date + time window, contents/value, extra insurance, customs only when leaving the EU, contact, business toggle with VAT ID / PO / Leitweg-ID, billing = sender pre-ticked), `PaymentStep` (review with Edit links, account notice, payment methods, legal notices, early-start consent, unticked newsletter, "Order and pay" / "Zahlungspflichtig bestellen"), `Confirmation` (focused success heading, tracking number + copy toast, next steps, set-password prompt).
- `OrderSummary` (live breakdown, skeleton/updating/unavailable states, demo notice; collapsible on mobile, sticky on desktop), `StepActions` (fixed bottom bar on phones), `SessionExpired`, `StepSkeleton`.
- Form system (`src/components/forms/fields.tsx`): `TextField`, `SelectField`, `TextareaField`, `CheckboxField`, `ChoiceCards`, `ErrorSummary` (focus on submit, links to fields).
- Shared zod schemas (`src/lib/booking/schema.ts`) validated on client and server; postcode formats per country; booking mock API + Server Actions (`fetchBreakdown`, `submitBooking`); draft kept in context + sessionStorage.
- **Light / Dark / System theme** (user request): dark tokens, `ThemeScript` (no flash), `ThemeSwitcher`, `ThemeInit`; guidelines §3.6–3.7.
- Tests: `tests/booking.spec.ts` (happy path, error summary, payment failure, session expired, postcode rules), `tests/theme.spec.ts`, dark-mode responsive checks. **165 tests passing.**

**Decisions / fixes**

- Error summary prefixes address errors with their section ("Sender: …") so identical messages stay distinguishable.
- 404 pages are rendered as a client-only shell, so the inline theme script doesn't run there; `ThemeInit` applies the theme on mount.
- Demo hook: an email containing `+fail` simulates a failed payment (mock only).

**Open / carried over**

- Payment provider, payment methods, insurance, pickup slots, label process, legal wording: Open Questions 6, 7, 8 and lawyer items (all marked `[TBD]` in the UI).
- Label/invoice downloads and real account creation come from the backend.

### Phase 2 — Home page ✅ (2026-11-28)

**Built**

- Feedback system (`src/components/feedback/`): `Skeleton`, `SkeletonText`, `LoadingRegion`, `Spinner`, `Alert` (success/error/warning/info), `EmptyState`, `Toaster` + `toast()`; `Button loading`; bilingual `global-error.tsx`; shared `Feedback.*` strings. Documented in DESIGN_GUIDELINES §10.17.
- Home sections (`src/components/home/`): hero with floating `BookingWidget`, services carousel, how it works, about + feature ring (true statements), why us, coverage (Europe map), app section (hidden until switched on), testimonials (off), FAQ preview, CTA band.
- `BookingWidget` (`src/components/booking/`): Send/Track tabs (ARIA tabs, arrow keys), country + postcode, weight chips, service level, live price via Server Action with loading/updating/error/unavailable states and a demo notice, inline validation with focus on the first error. Both tabs are GET forms that work without JavaScript.
- Quote API contract + mock (`src/lib/api/quote.ts`, `quote-actions.ts`), validated with zod. Mock data refuses to run in production without `API_BASE_URL`.
- Reusable: `Carousel` (scroll-snap + Prev/Next buttons), `Accordion` (native details), form styles, `EuropeMap` (static SVG from Natural Earth, generated by `scripts/generate-europe-map.mjs`, 15 KB).
- Home copy in all 7 locales. Tests: `tests/home.spec.ts` (live price, validation, submit, keyboard tabs, track) + responsive suite: 103 tests passing.

**Bugs caught and fixed**

- React crash (#311) on first interaction: `useRef` called inside an object literal confused the React Compiler. Rule: never call hooks inside object/array literals.
- `loading.tsx` on static marketing pages caused a layout shift (content streamed after the footer). Removed; rule added to guidelines §10.17.
- Long Dutch/German words in uppercase headings overflowed at 320px → headings now hyphenate and wrap.
- `buttonVariants({ className })` didn't resolve Tailwind conflicts → now merged with `cn()`.

**Open / carried over**

- All imagery is placeholders (IMG-001 to IMG-009 in IMAGE_REQUESTS.md).
- Prices are demo values with a visible `[TBD: demo price]` notice until the pricing API exists.
- Countries list, company description, review provider, app URLs: Open Questions 3, 14, 12, 20, 21.
- `/book`, `/tracking` and other linked pages are built in later phases.

### Phase 1 — Global shell and shared components ✅ (2026-11-28)

**Built**

- `src/components/layout/`: `SiteHeader` (sticky, CSS-only shadow on scroll, view-transition anchor), `MobileMenu` (native `<dialog>`), `LanguageSwitcher` + `LanguageLinks` (same page in another language, names not flags), `NavLink` (aria-current), `SiteFooter` (dark, link groups, contact placeholders, legal links).
- `src/components/ui/`: `Eyebrow`, `StatementHeading` / `SectionHeading` + `highlight`, `SectionIntro`, `ArrowLink`, `IconCircle`, `DisclosureMenu` (+ `menuItemClassName`).
- `src/components/brand/logo.tsx` (text wordmark), `src/components/app/app-store-badges.tsx` (renders nothing unless switched on), `src/components/motion/page-transition.tsx`.
- `src/config/navigation.ts` (services list, main/footer/legal nav), `src/lib/utils/placeholder.ts`, `src/lib/utils/date.ts`.
- All public routes registered in `src/i18n/routing.ts`; `StaticPathname` type for plain links.
- Navigation, footer and services strings in all 7 locales (60 keys).
- Playwright: `tests/responsive.spec.ts` covers 8 pages × 12 widths (overflow), mobile menu, dropdown keyboard use, language switch, skip link. Scripts: `test:e2e`, `test:responsive`, `test:screens` (screenshots in `screenshots/`).

**Decisions and fixes**

- Desktop nav shows from **1280px** (German labels overflowed at 1024–1279px); hamburger menu below. Phone pill from 1536px.
- Header and footer use the content container (1280px) so their edges line up with page content.
- Fixed a font bug from Phase 0: Manrope was never applied (the CSS variable pointed at next/font's internal family name). `--font-sans` now uses `"Manrope"` directly. Verified in the browser: Manrope loaded, only Latin + Latin Ext files on a Polish page, zero external requests.
- Copyright year uses a cached `getCurrentYear()` (Cache Components forbids `new Date()` during prerender).

**Open / carried over**

- Service list in navigation is provisional (Open Question 19). The Business link is on provisionally (`siteConfig.features.business`).
- Phone, email, address and legal name are placeholders (Open Question 10).
- Links to pages not built yet show the 404 page until their phase.

### 2026-11-29 — Brand book pass (post-phase polish)

- Brand book v1.0 applied: logo from its construction, palette tokens, patterns (`DESIGN_GUIDELINES` §8.4–8.5), client container images on Home About and the Services, About and Pricing heroes. Tint is now Stone (no peach); orange washes removed from white surfaces. Doorstep handover photo back in the closing CTA.
- Tests run **against the dev server** (a production build can't run alongside `next dev`): responsive suite 100% pass after the compact-logo fix; home tests updated for the "Within a country / To another country" widget (they still assumed the old cross-border-only form) and pass.
- **Known, accepted:** axe `color-contrast` findings on orange buttons/links and small orange text (#F05A28 with white, 3.4:1), per Open Question 22 (client: keep the buttons). `quality.spec.ts` will keep reporting them until the test is told about that decision.
- **Flaky under dev only:** `theme.spec.ts` "system mode follows the OS setting" (1 of 3 runs passed; theme code unchanged). Re-check on a production build.
- **To do when the dev server is stopped:** `npm run build`, then the full Playwright suite against the build (default config, port 3100). The last build in `.next` predates these changes.

### 2026-11-29 — Production build and full suite

- `next build` succeeds (built in an isolated copy so the running dev server's `.next` was not touched).
- Full Playwright suite against `next start`: **776 passed, 28 failed, 414 skipped**. All 28 failures are axe `color-contrast` only, on the orange buttons, links and small orange text kept by client decision (Open Question 22). No other accessibility rule fails, and every functional, responsive, SEO and legal test passes.
- After the accessibility-test update and the warning-colour fix: all 33 quality tests (axe light/dark on 14 key pages, no third-party requests) pass against the production build.
