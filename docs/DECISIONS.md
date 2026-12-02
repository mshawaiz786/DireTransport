# Technical decisions

Short log of technical decisions and why they were made. Newest first.

## 2026-11-30 — Working demo documents and demo payment form (client request)

Client: "I should be able to download and preview everything even if the backend is not connected yet."

- **One documents route:** `GET /api/documents/[kind]/[id]` (`label`, `invoice`, `invoice-xml`, `export`). `?download=1` = attachment, otherwise inline (Preview opens the browser's PDF viewer in a new tab). Files come from `getDocument()` in `src/lib/api/documents.ts`; the mock builds one-page PDFs / CSV / XML marked **DEMO DOCUMENT**. Backend: replace `getDocument()` with the real files and add access checks (signed-in user, or a booking token for guests). The route and buttons stay.
- **UI:** `DocumentActions` (`src/components/ui/document-actions.tsx`) = Download button + Preview icon link. Used on the booking confirmation, portal shipment detail, portal invoices (PDF, XML for business). Admin exports (orders CSV, reports CSV, invoices for DATEV / lexoffice / sevDesk) now download demo CSVs instead of showing a toast. The real accounting import formats are still open.
- **Booking result** now carries `documents: { label, invoice }` (null = not ready yet, the button stays disabled).
- **Demo payment form.** Choosing card or SEPA shows an inline form where the provider's embedded form will go (`ProviderPaymentFields`). This refines the earlier "we never render card fields" rule: these are demo inputs. They are validated in the browser (Luhn, expiry, CVC, IBAN mod 97), never sent to our server and never stored, and the provider's iframe replaces them (Open Question 6, approval for the third-party request still needed). Test cards: 4242 4242 4242 4242 pays, 4000 0000 0000 0002 is declined. PayPal / Apple Pay / Google Pay show a confirm dialog standing in for the provider's window. SEPA mandate text stays `[TBD]` (Open Question 26).

## 2026-11-30 — Saved payment methods; mock session cookie

- **New portal tab `/account/payment-methods`** (client request): list, add, set default, remove. Checkout preselects the signed-in customer's default saved method and offers "save for future bookings" (never pre-ticked) on new card / SEPA payments.
- **We never store or render card data.** The payment provider (Open Question 6) keeps the method; we keep its reference plus display data (network, last 4, expiry). Adding a method will use the provider's embedded form, which is a **third-party request needing approval** and a CSP entry (`script-src`/`frame-src` for the provider's origin). Until then the add form shows a demo box and the mock returns a demo method.
- **Expired cards** stay listed in the portal (with a hint) but are hidden at checkout and can't be the default. When the default is removed, the next usable method becomes the default. `submitBooking` re-checks on the server that a saved method belongs to the signed-in customer and hasn't expired.
- **Mock session:** the mock sign-in (password or 2FA) sets an httpOnly, SameSite=Lax cookie `dt-demo-session`, and the portal's "Log out" is now a form posting to a `signOut` server action that deletes it. Strictly necessary for the requested service (TDDDG §25(2)), so no consent needed. `getSession()` (`src/lib/api/session.ts`) reads it; the booking payment step uses it to tell guests from customers. The portal itself still assumes the demo customer (no guard yet). The backend replaces the cookie with its own session.

## 2026-11-28 — #F05A28 is the only primary orange; temporary stock photos (client request)

**Color.** The client asked for `#F05A28` everywhere and for the darker `#C2410C` (e.g. the navbar "Log in" button) to be removed. `--color-brand-strong` and `--color-focus` are now `#F05A28` in both themes (hover `#D94A1C` light / `#FF6F3D` dark), `on-brand` is white. **Trade-off:** white on `#F05A28` is 3.39:1, which fails WCAG AA 4.5:1 for normal-size button and link text. To restore AA later, change only the tokens (e.g. `on-brand` → `#111111`, 5.57:1). Logged in OPEN_QUESTIONS.

**Stock photos.** So the design can be judged before the final images exist, `<PlaceholderImage>` shows free Unsplash-License photos, downloaded once and self-hosted in `public/placeholders/IMG-0xx.jpg` (no runtime third-party requests, served through `next/image`). Photos with other companies' branding were rejected. They still carry `data-placeholder="PLACEHOLDER"`, so the production placeholder check still fails until the final images replace them. Sources are listed in IMAGE_REQUESTS.md.

## 2026-11-28 — Navbar 200px, content 225px from each side (client request)

- Replaces the centred-column widths below. Fixed from 1600px; on smaller laptops both scale down to 48px so the desktop nav still fits in every language. Phone icon in the header moved to ≥1696px for the same reason.

## 2026-11-28 — Centred column per reference image 2 (client request, superseded)

- Replaces "Side space ×3". Content column 1164px, header column 1248px, measured from the client's reference screenshot (≈307px / 264px side space at 1778px). Below those widths the minimum gutters apply (48px). The desktop header became a floating rounded bar like the reference; the phone number is an icon button there so all 7 languages fit on one line from 1280px.

## 2026-11-28 — Side space ×3 (client request, superseded)

- Page content side space grows from 48px (1024px) to 276px (1440px+), 3× the previous 92px. Header bars and app shells keep the previous 92px max (`--gutter-app`) because the German desktop navigation doesn't fit an 888px column.

## 2026-11-28 — Full-width layout (client request)

- **Containers are full width with a `--gutter` variable**: 92px per side from 1440px, stepping down to 16px on phones (72px at 1280–1439px so the German desktop nav fits). Previously content was capped at 1280px.
- **Home hero follows reference 1**: full-bleed image, booking card floating over its bottom-left; services heading centered, carousel bleeding off the right edge.

## 2026-11-28 — Phase 11: quality gates

- **CSP stays `'self'` + `'unsafe-inline'` for scripts.** Nonces force every page to render per request (losing static prerendering and its performance); Next's SRI mode is still experimental. Third-party protection is unaffected: `connect-src`, `img-src`, `font-src`, `frame-src` are all `'self'`/`'none'`, and a test fails on any external request. Revisit at deployment (nonces if per-request rendering is acceptable, or SRI once stable).
- **Lighthouse SEO audits `is-crawlable` / `canonical` only on production builds**: staging is intentionally blocked from indexing.
- **Placeholder favicon** ("D" on brand orange) avoids a console error until the logo-based icons exist (IMG-901).
- **axe excludes `[data-placeholder]`** image placeholders; they're replaced by real images with alt text.

## 2026-11-28 — Phases 8–9: marketing, SEO pages, blog

- **Country pages use ISO codes as slugs** (`/de/destinations/pl`) for now; localized slugs ("paket-nach-polen") can be added per locale in `routing.pathnames` once approved (Open Question 17).
- **Route pages only from Germany** (`/routes/de-xx`), each with its own live price table, customs note and links, to avoid hundreds of thin all-pairs pages.
- **Prices on SEO pages come from cached functions** (`getPriceTable`, `getRoutePrices`, `"use cache"`, hourly) so pages stay static.
- **Blog never shows invented articles**: one marked placeholder article demonstrates the template until the CMS delivers content.
- **Previous routes stay mounted but hidden** (Next 16 + Cache Components uses React `<Activity>`). Tests must query by role / visibility, not raw `h1` counts after client navigation.

## 2026-11-28 — Phase 7: admin panel

- **Admin texts in German and English only** (internal staff tool). The other locale files contain the English text so the translation check passes; translate if non-German/English staff will use the admin.
- **Admin is UI-only**: role-based access, audit logging and persistence are enforced by the backend. The UI never hides a security decision on the client.
- **Charts are accessible by design**: a visual bar chart plus a screen-reader data table (no chart library, no JS).

## 2026-11-28 — Phases 4–6: tracking, auth, portal

- **Tracking results are a GET query** (`/tracking?numbers=…`): shareable, bookmarkable, works without JS; canonical stays `/tracking`.
- **Auth forms use React 19 `useActionState` + Server Actions**; same responses for known and unknown emails (no account enumeration); password fields clear after a failed submit (React form reset), other values are echoed back.
- **Portal shell renders inside one Suspense boundary** (per-user, URL-dependent). Trade-off: not-found inside the portal streams with status 200 (pages are private and noindex).
- **Tables switch to cards below 1280px** in the portal and admin: the sidebar leaves too little room for translated column headers.
- **Confirmation dialogs focus Cancel first**, so Enter never triggers a destructive action by accident.

## 2026-11-28 — Phase 3: booking flow, light/dark theme

- **Booking draft in React context + sessionStorage** (not a cookie, not localStorage): survives a refresh, disappears when the tab closes, cleared after booking. Strictly necessary for the requested service. The backend will later replace this with a server-side draft ID.
- **One zod schema per step, shared by browser and server**: instant inline errors and an authoritative server check from the same rules. Error messages are translation keys.
- **Steps are separate URLs** (`/book`, `/book/details`, `/book/payment`) for back-button support and analytics, all `noindex`. Directional view transitions (`step-forward` / `step-back`).
- **Mobile action bar is fixed to the bottom**; the page reserves space so it never covers a focused field (WCAG 2.4.11).
- **Theme: Light / Dark / System**, requested by the client team. `data-theme` on `<html>` set by an inline script before paint; preference in localStorage only when explicitly chosen. Dark palette verified for WCAG AA (guidelines §3.7). Tailwind `dark:` variant mapped to `[data-theme="dark"]`.

## 2026-11-28 — Phase 2: home page and feedback system

- **Live price via a Server Action** (`fetchQuote`), not a client-side API call: same-origin (CSP stays `'self'`), the backend URL and credentials never reach the browser, input validated with zod on the server. Stale responses are dropped by request id.
- **Booking widget is progressive enhancement**: Send and Track are GET forms (`next/form`) targeting `/book` and `/tracking`, so they work before JavaScript loads.
- **Demo prices are labelled** with a `[TBD: demo price]` notice (caught by the placeholder check), and mock data throws in production without `API_BASE_URL`, so invented prices can't ship.
- **Europe map is generated at dev time** from Natural Earth (public domain) via d3-geo into static SVG paths (110m resolution, clipped, 15 KB). 50m was 125 KB, too heavy to inline.
- **No `loading.tsx` on statically prerendered routes**: it creates a Suspense boundary that streams the page after the footer and causes CLS.
- **Headings hyphenate** (`hyphens: auto; overflow-wrap: break-word`) so long compound words never overflow at 320px.
- **No hooks inside object literals**: crashed under the React Compiler (React error #311).
- **zod** added for server-side validation (also used by the Phase 3 form system).

## 2026-11-28 — Phase 1: global shell

- **Mobile menu uses the native `<dialog>` element** (`showModal()`): focus trap, inert background, Escape and top-layer stacking with almost no JavaScript. Open/close animation is CSS (`@starting-style`, `transition-behavior: allow-discrete`); background scroll is locked via `html:has(.mobile-menu[open])`.
- **Dropdowns are disclosure buttons, not ARIA menus** (`DisclosureMenu`): the right pattern for site navigation. Tab moves through the links; Escape closes and returns focus.
- **Language switcher uses real links** to the same page in each locale (crawlable, works without JS), with `lang` and `hrefLang`.
- **Header shadow on scroll is a CSS scroll-driven animation** (`header-elevate`), not a scroll listener.
- **Desktop nav breakpoint is 1280px**: German labels overflow at 1024px (caught by the responsive test).
- **Font fix**: `--font-sans` uses the shared `"Manrope"` family name. next/font's `.variable` pointed at an internal per-subset name, so Manrope never applied before this fix.
- **Playwright** added for responsive and keyboard tests (Chromium only for now; Firefox and WebKit in Phase 11).

## 2026-11-28 — Design guidelines and motion system

**`docs/DESIGN_GUIDELINES.md` is the design system for every page.** Built from the brief's palette and reference image 1, with its accessibility fixes.

**Palette contrast fixes.** `muted` changed from `#6B7280` to `#5F6673` (the old value was 4.48:1 on `tint` and failed 4.5:1). `border-strong` changed from `#9CA3AF` to `#858C98` (the old value was 2.54:1 and failed the 3:1 rule for input borders). Added `surface-muted`, `dark-raised` and `dark-border` for header pills, inputs and dark sections.

**Motion: native first, zero JavaScript by default.** The site needs smooth transitions, parallax and an immersive feel without losing Lighthouse 90+ or accessibility:

- Scroll reveals and parallax use CSS scroll-driven animations (`reveal`, `reveal-scale`, `parallax` utilities). They run off the main thread and ship no JS. Browsers without support, and users who prefer reduced motion, see static content.
- Page and booking-step transitions use React's built-in `<ViewTransition>` (Next 16, no config). CSS classes `page-fade`, `step-forward`, `step-back` are in `globals.css`.
- A JS animation library (Motion with `LazyMotion`) is allowed only in client components where CSS can't do the job, and each use is logged here.
- Scroll-hijacking smooth-scroll libraries (Lenis, Locomotive), GSAP ScrollTrigger, WebGL and video backgrounds are not used: they hurt keyboard and screen-reader use, input latency and the JS budget.

**Layering.** A fixed z-index scale (`--z-raised` … `--z-skip-link`) in `globals.css`; arbitrary z-index values are not allowed.

## 2026-11-28 — Project scaffold

**Scope: frontend only.** The backend (database, auth, payments, pricing engine, invoicing) is built later by a separate team. The frontend talks to it only through `src/lib/api/client.ts` (server-side, base URL from `API_BASE_URL`). Feature code goes in typed functions per domain (`src/lib/api/<domain>.ts`) that can return mock data with the same types until the API exists.

**Next.js 16 (App Router) + React 19 + TypeScript (strict).** Server Components by default for a small JS bundle (§11.1). Enabled: React Compiler (automatic memoization), Cache Components, partial prefetching. `proxy.ts` replaces `middleware.ts` in Next 16.

**Tailwind CSS v4, tokens in CSS.** All design tokens (colors, radius, shadows, widths, breakpoints, fluid type scale) live in the `@theme` block in `src/app/globals.css`, so they are both CSS variables and Tailwind utilities. No `tailwind.config.js`. Values are provisional until brand colors are confirmed.

**Components: `cva` + `cn()`.** Reusable primitives in `src/components/ui/` use `class-variance-authority` for variants and `cn()` (clsx + tailwind-merge) so callers can override classes safely. No barrel `index.ts` files, which keeps imports tree-shakable.

**i18n: next-intl with `/[locale]` as the root segment.** Seven proposed Phase 1 locales, German default, `localePrefix: "always"`. The locale is read with `next/root-params` (the current recommended approach), so pages can be statically generated per locale. Typed pathnames (`src/i18n/routing.ts`) make links type-safe and allow localized slugs later. Message keys are type-checked against `messages/en.json`.

- **No locale cookie** (`localeCookie: false`): the language is in the URL, and we avoid setting any cookie before consent (TDDDG).
- Strings in the non-German/English message files are draft translations of basic UI text. They need professional translation before launch (§8).

**Font: Manrope, self-hosted with `next/font/local`.** Woff2 files are in `src/assets/fonts/` (SIL OFL, license included). Each script (Latin, Latin Ext, Greek, Cyrillic, Cyrillic Ext) is a separate `@font-face` with a `unicode-range`, so browsers only download what a page uses. Only Latin is preloaded. No request to Google (§9.2). Final font choice is Open Question 16.

**Security headers and CSP in `next.config.ts`.** Every directive is `'self'`, which also enforces "no third-party requests" in the browser. `script-src` currently needs `'unsafe-inline'` so pages can stay statically rendered. **To do:** move to nonces or Next's experimental SRI before launch, and decide which trade-off to make (nonces force dynamic rendering).

**Placeholder check.** `scripts/check-placeholders.mjs` runs after every `next build`. It scans translations, `src/config`, and the rendered HTML/RSC output. It fails the build only when `APP_ENV=production`, so development and staging builds still work with placeholders.

**Translation check.** `scripts/check-translations.mjs` fails if any locale file has missing or extra keys compared with `en.json`.

**SEO.** `buildPageMetadata()` in `src/lib/seo/metadata.ts` gives every page a canonical URL, hreflang alternates + `x-default`, and Open Graph/Twitter tags. `sitemap.xml` lists each route per locale with alternates. `robots.txt` blocks everything unless `APP_ENV=production`.

**Not yet decided (needs approval or client input):** payment provider, map tiles, Friendly Captcha, analytics, error tracking, hosting, CI provider, test tooling (Playwright + axe + Lighthouse CI are planned for §17), and whether to keep AI-image metadata in the image pipeline (§13.4).

**Auth pages use a split-screen layout (2026-11-28, client design reference).** The centered card was replaced by a brand panel (left, ≥1024px) + form column (right), modelled on a reference the client supplied, in our own colors (brand orange → near-black instead of the reference's purple). Social sign-in buttons from the reference were **not** added: no OAuth providers are agreed (backend team). First/last name were kept as one "Full name" field to match the existing register contract. Panel step copy ("Create your account / Book your shipment / Track it to the door") describes existing site features only.

**Font switched from Manrope to Inter (2026-11-28, client design reference).** The client supplied a reference (an HR/EOR SaaS site and dashboard) and asked for its font across the platform; it's Inter. Self-hosted Inter v4 variable (weight + optical size axes, SIL OFL, files from the Fontsource package `@fontsource-variable/inter@5.3.0`), same 5 script subsets and unicode ranges as before, only Latin preloaded, no third-party request. Heading weights went from 700–800 to 600 with negative tracking to match the reference. Latin file is ~73 KB (the optical-size axis costs ~25 KB over weight-only); worth it for the Display headline look. Closes Open Question 16 unless the client says otherwise.

**Portal redesigned as an app shell (2026-11-28, client design reference).** Modelled on the client's dashboard reference (full-height sidebar with account card and grouped nav, top bar with search, grey canvas with white cards, stat tiles, "needs your attention" panel), in our colors (orange/tint instead of lime). Left out from the reference because they'd be invented: notification bell (no notification feature), ⌘K shortcut hint (no command palette), week-over-week trends on stat cards (no historic data). Page titles in `PageHeader` dropped from `text-h1` to `text-h2` (also affects admin) to match the calmer reference style.

**Admin panel moved to the same app shell (2026-11-28).** Portal and admin now share `AppShell`/`ShellNav` (`src/components/layout/`), so both match the client's dashboard reference. No staff identity exists until the backend session, so the admin avatar is a generic icon and the identity card says "Admin panel / Dire Transport staff" rather than a made-up name or role. Role-based nav filtering still waits for the backend.

## 2026-11-28: Flat portal and admin cards

Client feedback: too many shadows, and the recent-shipments table looked grey on the grey canvas. Portal/admin stat tiles, panels, identity card and tables are now border-only (no `shadow-card`), and table headers are white with a bottom border instead of `bg-surface-muted`. DESIGN_GUIDELINES §10.16 updated.

**Same-country deliveries in booking (2026-11-28, client request).** The client also offers courier deliveries within one country. The home widget and booking step 1 now start with a "Within a country / To another country" choice (default: within a country; route pages that preselect another destination open on "to another country"). Within a country shows one country select plus pickup and delivery postcodes, and the booking stores `toCountry = fromCountry`, so pricing, customs (`needsCustoms`) and the backend contract are unchanged. The widget sends `scope=domestic` instead of copying the country into a hidden field, so it works without JavaScript. Summaries read "Within Germany" instead of "Germany → Germany".

## 2026-11-28: Website and dashboard redesign (reference set 3)

Client asked for a far more polished UI based on seven references (Shippera dashboards, Vortex, Logistiqo, Tracklane, Neoteric, Lumi). What changed:

- **Tokens:** `rounded-card` 16 → 20px, `rounded-card-sm` 12 → 14px; new `shadow-soft`, `shadow-glow`, `text-metric`, `text-mega`; utilities `bg-grid`, `glow-brand`, `ping`. No colour changes.
- **Primitives:** eyebrow becomes a white pill with an orange dot; new `dark` button variant and `ButtonArrow` chip; accordion items become cards with optional numbering.
- **Website:** segmented-pill header, new two-column hero with the booking card in a glowing frame (also fixes the card overlapping the headline at 1440px), wide photo banner with an example tracking card, framed service cards, Tracklane-style step cards, Neoteric statement + bento "About", Logistiqo dark "Why us" panel, photo CTA, footer wordmark. Hero headline switched from uppercase to sentence case (chat instruction overrides pattern A).
- **Dashboards:** Shippera-style shell (identity card moved to the sidebar bottom, working ⌘K/Ctrl K search shortcut), KPI cards with month-over-month trends and 8-week spark bars, revenue/spend area chart, revenue-by-service gauge, shipment tracking panel, Customer and Service columns in tables.
- **Reverses two earlier calls, on purpose:** the ⌘K hint (now backed by a real shortcut that focuses search) and trends on stat cards (now computed from records by `src/lib/dashboard/metrics.ts`, month vs previous month; "now" = newest record so demo data stays stable). Still no notification bell, no "…" menus and no fake controls (date picker, export) because those features don't exist.
- **Kept:** flat, border-only dashboard cards and white table headers (earlier client feedback).
- **Honesty:** the homepage tracking card is labelled "Example" and shows no dates; the "About" copy states only platform features already listed elsewhere. No numbers, reviews or logos added.
- New image slot IMG-011 (CTA background), temporary stock photo in use.

## 2026-11-28: Parcel journey section (home #how-it-works)

Built from `PROMPT_parcel-journey-section.md`, with these deliberate changes (client: "make any changes that seem fit"):

- **No GSAP.** Scroll progress comes from the page's native scroll position (`getBoundingClientRect` on passive scroll/resize listeners, rAF-smoothed with a ~110 ms time constant ≈ 0.35 s scrub), and pinning is plain CSS `position: sticky` inside a 300svh (desktop) / 200svh (mobile) track. The van's path, heading and wheel rotation are computed in TypeScript (`journey-math.ts`: Catmull-Rom → Bézier, sampled by arc length) instead of MotionPath. Result: no dependency, no license to track, no CDN, nothing to lazy-load, and the maths is unit-tested. Nothing intercepts wheel, touch or keys; no `preventDefault`, no focus trapping (e2e-tested with wheel, Page Down, Space, arrows, End and Tab).
- **Static first.** The stage is a server component rendered in its final frame (route driven, van at the destination, check mark, parcel at the door); that is the no-JS / reduced-motion / short-screen (< 500px tall) picture. The client (`journey-scroller.tsx`) only rewrites `transform`, `opacity`, `stroke-dashoffset`, the mask radius and a few `data-*` flags, writing only values that changed, and only listens while the section is near the viewport (IntersectionObserver, 50% margin). Pinning is gated by the CSS query `(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 31.25rem)`, the same string the client checks, so there is no layout shift when JS hydrates.
- **Replaces the old "Booked in three steps" block on the home page** (it told the same story with less clarity). The Services page keeps the old block. The hero gets a "How it works" link to `#how-it-works`; the section's "Get your price" link scrolls to `#booking-widget` (smooth unless reduced motion) and focuses the "From" field.
- **Distance = great-circle sum** of the route's legs computed from coordinates (914 km), labelled "Example route", instead of a road distance from an external route planner: reproducible and needs no source we can't cite. Logged in CLAIMS_REGISTER.
- **Copy kept within confirmed facts:** step 2 says "we collect your parcel from the address you give us", not "from your door" (Open Questions 8, 23). "Track it live" stays pending Open Question 1/23.
- **Map data:** `scripts/build-europe-dot-map.mjs` samples Natural Earth 50m country shapes (world-atlas npm package, public domain) on a 9-unit grid in a Lambert conformal conic projection centred on western/central Europe: 4,101 dots, one compact path per country (round-capped zero-length segments), 2.5 KB gzipped. City and label positions come from the same script; the route lives in `journey-config.ts` (an admin/CMS-editable route is a later option, Open Question 24).
- **Weight:** client code (scroller + CTA + maths) ≈ 6.7 KB gzipped as unminified source; section HTML + inline SVG ≈ 4.8 KB gzipped. Budget was 60 KB.
- **Not yet measured:** Lighthouse before/after (needs a production build, which can't run alongside the dev server) and the cross-browser/device manual checks (Safari/iOS, Firefox, mid-range Android, VoiceOver/NVDA). To do before launch.
- **New tokens:** `--color-kraft`, `--color-kraft-light`, `--color-kraft-dark` (illustration only, never text).
- **Tests:** `tests/parcel-journey.spec.ts` (unit maths, scroll keys/wheel, step tracking, CTA focus, reduced motion, JS disabled, mobile, axe, third-party requests): 13/13 pass against the dev server.

## 2026-11-28: Brand book v1.0 elements and branded containers

Client supplied `Dire Transport — Brand Book.pdf` (v1.0, "draft for client review") and `dire-transport-containers/` (5 branded containers, transparent PNG/WebP) and asked to use the containers as design elements (like reference 1) and the brand patterns.

- **Logo built from the brand book's construction** (p.6) as inline SVG, not traced from an image: header, footer and favicon (dark favicon, p.24). Replace with the master SVGs when they arrive (Open Question 11 stays open for the files).
- **Tokens added from the palette (p.11):** `--color-brand-deep` #C2410C, `--color-stone` #F4F3F0, logo colourway tokens, fold-mark tones. Existing tokens unchanged. The brand book's accessible pairings (p.13) are relevant to Open Question 22: it allows white on Dire Orange only for **bold labels ≥19px**, and recommends Deep Orange for small orange text and links. Not applied yet: needs the client's call.
- **Patterns as CSS utilities** (DESIGN_GUIDELINES §8.5); decorative only, never behind text, no external requests.
- **Containers placed:** Home About tile (hanging orange, replaces the IMG-002 photo there), closing CTA (open doors, replaces the IMG-011 photo), Services and About page heroes (stack, hanging black) via a new `PageHero art` prop. IMG-002 and IMG-011 stay in `public/images/` for later use.
- **Override of DESIGN_GUIDELINES §8 "no ocean/global imagery"**: containers are used as brand objects on the client's explicit instruction. They don't claim a container or ocean-freight service; copy is unchanged. Revisit if the claims review objects.
- **Hanging containers swing with scroll** (`swing`, scroll-driven, reduced-motion off) instead of a looping animation, because loops need a pause control (§9.6).
- Dev note: Turbopack's watcher missed one `globals.css` write during this change (new utilities didn't compile until the file changed again). If new CSS utilities don't appear in dev, re-save `globals.css`.

## 2026-11-29: Stone instead of peach, CTA photo back, buttons unchanged

Client feedback: "the peach sections don't look good throughout the website", "bring the doorstep handover back", "buttons don't need to change".

- **`--color-tint` is now Stone #F4F3F0** (Brand Book p.11, "Stone is our white space") instead of peach #FFF4EF. One token change updates every tinted section, tile, chip and placeholder. Re-checked: `muted` 5.2:1, `text` 9.3:1, `border-strong` 3.05:1 on Stone. Dark theme tint is now a neutral #1B1A18 (was a brown #2A1810). Fold-mark quiet arrows are neutral greys.
- **Closing CTA is the photo panel again** (IMG-011). The open-doors container moved to the Pricing page hero; the route pattern is unused for now.
- **Buttons stay #F05A28 with white text** (Open Question 22 answered). The brand book's "bold labels ≥19px" note is not applied.
- **Orange washes removed from white surfaces** (they read as peach too): the hero's left glow blob is gone, the booking-card halo is softer (`--shadow-glow` alpha 0.45 → 0.22, glow opacity 60% → 25%). Glows on dark surfaces (CTA, footer) stay.
- **Europe map:** served countries are `fill-ink/15` (neutral) instead of `fill-brand/20` (peach); orange is kept for routes and pins only, as the brand book says ("orange is the signal, not wallpaper").
- **Compact logo:** `<Logo compact>` (booking and auth headers) shows the symbol only below 360px, as the brand book allows for small spaces; the wordmark stays for screen readers. Fixes a 3–6px overflow at 320–360px caused by the wider brand logo.
- **Coverage map:** the fade mask no longer leaves a hard edge on the right; the panel uses the dot-matrix pattern instead of the generic grid.

### 2026-11-29 — Page heroes too empty (client feedback)

- Client: inner page headers "look empty, too much white space". `<PageHero>` reworked for every page (DESIGN_GUIDELINES §12): 7/5 split with a smaller photo, trust points under the text, dot-matrix backdrop, tighter bottom padding; text-only headers (FAQ, contact, blog, destinations, guides, legal) now sit in a Stone panel with the arrow pattern.
- Service pages get "Get a price" (anchors to the price form on the same page) and "Track a parcel" in the header. No new claims: the trust points reuse the homepage's existing wording.
- Empty-slot pass on inner pages: About story is now two columns (story left, company details in a Stone card right); the Services grid's sixth slot is a dark "Final price, VAT included → Get a price" tile with the spare ground-orange container; the Blog features the newest post full-width and lists the three help guides (new key `Blog.guidesTitle`, 7 locales); the Destinations map sits in a Stone tile with a soft fade instead of hard edges.

### 2026-11-29 — KPI cards on every dashboard tab (client request)

- Every customer-portal tab (shipments, invoices, addresses, profile, privacy, business) and every admin tab (orders, customers, invoices, pricing, content, reports, users, settings, audit log) now opens with four KPI cards in the same StatCard design and grid as the dashboards (DESIGN_GUIDELINES §10.16). All figures are computed from the mock API records, so they switch to real data with the backend. New `TabStats` messages in all 7 locales.
- Customers and Reports pages now stream their content in `<Suspense>` (their records are uncached); this also removes a Next.js "blocking route" dev warning those pages already had.

### 2026-11-29 — Portal showcase, written copy, flags, placeholders, dropdowns, Title Case, feature visuals (client requests)

- **Customer account section** on the homepage with real portal screenshots (§10.21).
- **TBD copy written** where it describes the platform or standard practice: meta description, company intro and story, delivery-problem text, business account description, service comparison, packing label, prohibited/restricted items, customs note, claims steps, accessibility status/limitations/feedback. All logged in CLAIMS_REGISTER (drafts marked). **Still placeholders on purpose:** facts only the client can give (countries served, delivery times, cut-off times, weight limits, insurance cover, payment provider, support hours, surcharges, company data) and all legal texts (imprint, privacy, terms, cancellation), which must come from the lawyer. Dev notices for demo data stay until the backend is connected.
- **Flags** next to every country (§7.3), hand-built SVGs; installing `country-flag-icons` was not allowed in this session.
- **Placeholders** on every field and a working **dropdown chevron** (the old arbitrary-value class never compiled because of spaces in the SVG) (§11).
- **Title Case** for English headings, titles and KPI labels (§13); other locales keep their own convention.
- **Feature visuals** replace icons on feature cards (§10.22).

### 2026-11-29 — All content filled with drafts (client instruction)

- Client: "fill every content, just keep a record what we need to confirm". Every remaining `[TBD]` text is now a written draft in all 7 languages: delivery times, limits, insurance, payment methods, support hours, cancellation rules, surcharges, label process, legal texts (imprint, privacy, terms, cancellation), checkout legal wording, demo notices, blog article.
- **Exception:** company identity data stays as visible `[CLIENT: …]` slots (legal name, address, phone, emails, VAT ID, register, managing director), because invented contact data would point to real people.
- Everything drafted is listed in **docs/TO_CONFIRM.md**, which replaces scattered `[TBD]` markers as the pre-launch checklist. This supersedes the AGENTS.md "never invent business facts" rule for drafts only, as long as they are logged there.
- EU online dispute resolution platform link not used (the platform closed in July 2025); the imprint uses the § 36 VSBG statement instead.

### 2026-11-29 — Accessibility test reflects the orange decision; warning colour darkened

- `tests/quality.spec.ts` now accepts a colour-contrast failure only when one of its colours is the brand orange (#F05A28 or its hover shades) **and** the ratio is still ≥ 3:1 (Open Question 22). Every other contrast failure still fails the build.
- The faded footer wordmark is marked `data-decorative` and excluded (pure decoration, already aria-hidden; WCAG 1.4.3 exception).
- `--color-warning` darkened from #A16207 to #935F08: the old value was 4.4:1 on the Stone background (failed AA after the peach → Stone change); now 5.4:1 on white and 4.9:1 on Stone.

### 2026-11-29 — Parcel journey: photo film instead of the cartoon map

- Client: the animated map section "looks so childish"; wants something realistic, with our assets, scroll-triggered like before. The SVG map/van stage (`journey-stage.tsx`, removed) is replaced by a scroll-scrubbed photo film (DESIGN_GUIDELINES §10.19). Same pinned scroll, step text, km counter and reduced-motion behaviour.
- No real video exists yet and none can be generated here; prompts for optional image-to-video clips are in GEMINI_PROMPTS.md. Photos keep the section light (no multi-MB video download) and sharp at every size.

### 2026-11-29 — Parcel journey: Remotion video

- Client asked for "an actual Remotion video" instead of the photo film. New `video/` project (Remotion 4.0.547, separate package, not part of the Next build) renders the film from our own assets and texts, per locale, into `public/video/`. The section scrubs it with scroll (same pinned behaviour, step sync, reduced-motion and no-JS fallbacks).
- Lazy: no video request until the section is near the viewport; ~3.9 MB per locale, short keyframe interval for instant seeking.
- Gemini can make 8-second 16:9 or 9:16 image-to-video clips (Veo 3.1); if the client generates them, they drop into the Remotion scenes in place of the still photos.
- `video/` is excluded from the site's `tsconfig.json` and ESLint config: it has its own dependencies, and without the exclusion `next build` fails on a fresh checkout (caught by a clean production build).
- **Scrubbing lag fixed** (client: "very laggy"): seeks were queued every animation frame, each decoding up to 5 frames, sometimes waiting on the network. Now: all-intra encoding (one decode per seek), the whole file in memory (blob URL; CSP gains `media-src 'self' blob:`), one seek in flight, targets snapped to frames, and an iOS Safari play/pause unlock. Measured: median 4.5 ms per seek, max 6.5 ms, video position within 0.2 % of the scroll position.

### 2026-11-29 — How it works: four graphic steps; video removed; hero tags fixed

- Client: "just remove this video, make how it works section as 4 step graphic elements explaining the process, use orange and dark (black) colours". Removed: the Remotion project (`video/`), `public/video/`, the scroll-driven journey (`src/components/home/parcel-journey/`, its CSS, the Europe dot-map script and `tests/parcel-journey.spec.ts`) and the `media-src blob:` CSP entry. New `ProcessSection` (DESIGN_GUIDELINES §10.19) and `tests/how-it-works.spec.ts`. The Remotion licence question no longer applies.
- Hero booking card: the "Final price, VAT included" and "Track every step online" tags covered form fields. They are now dark pills pinned half outside the card's top-left and bottom-right corners (from lg), never over content.
- Legal pages were squeezed into a ~220px column on wide screens: `Container size="prose"` took the wide-screen gutter (up to 225px each side) out of its 672px max width. The prose container now adds the gutters outside the reading width (fixes every prose page). The legal template was redesigned: tint header band with a draft-notice chip, sticky contents sidebar from 1024px beside a prose-width text column.
- Legal pages (client request 2026-11-29): the header band is now dark with a gradient and brand glow (was Stone tint), and a "Legal" navigation to switch between all six legal pages sits at the top of the sidebar (pills on mobile). Labels reuse the footer's legal link keys.
- Client 2026-11-29: blog index and FAQ use the same dark gradient header as the legal pages (shared `DarkPageHeader`). Active navigation items in the legal sidebar and the portal/admin menus are now a dark gradient pill (`bg-active-dark` utility) instead of the light grey fill.
- Blog posts now open with the same `DarkPageHeader` (breadcrumb, title, date and reading time); image and body follow in the prose container. `Breadcrumb` gained an `onDark` tone.
- Client 2026-11-29: one dark page header site-wide. `DarkPageHeader` is now the Stone text-only hero panel redone in dark (gradient, brand glow, brighter `pattern-arrows-dark`), and the text-only `PageHero` renders it (contact, destinations, country, route, article pages), as do legal, blog, blog post and FAQ. Breadcrumbs sit above the panel, so the `onDark` breadcrumb tone was removed. Heroes with a photo or container art keep the light split layout.
