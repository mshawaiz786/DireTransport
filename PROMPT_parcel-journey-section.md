# Build task: "A parcel's journey across Europe" — scroll-driven homepage section

> Read `PROJECT_BRIEF.md` first. Everything in it still applies (no third-party requests, WCAG 2.2 AA, Lighthouse ≥ 90 on mobile, no made-up numbers or claims, 24-language readiness, image rules). If anything here conflicts with the brief, the brief wins, and design guidance I give you in chat wins over both.

## 1. Goal

Build a **scroll-driven storytelling section** for the Dire Transport homepage that explains the whole service in four steps (price → pickup → live tracking → delivered) and ends with a button back to the booking widget.

- **Made entirely in code:** SVG, CSS and TypeScript. **No photos and no AI-generated images.**
- The **only brand asset** is the client's real SVG logo. Until it arrives, use the text wordmark "Dire Transport" in the brand font, and log the missing logo in `docs/OPEN_QUESTIONS.md`.
- Style: the clean white look of reference image 1, using the brand-orange tokens from the brief (§14.4).
- Inspiration: the scroll animations on unitedcarriers.com (their dotted world map, and the vehicle that assembles from parts as you scroll). **Do not copy their code, assets or layout**, and **do not repeat their mistakes**: their section takes over scrolling and traps the keyboard (Page Down and the arrow keys stop working). Ours must never do that.

## 2. Where it sits on the homepage

- **Below the hero and the first content section, never in the first screen.** The booking widget must stay the first thing people see, and this section must not affect the page's load speed (LCP).
- Give it an anchor id: `#how-it-works`.
- Add a "How it works" link to it from the header or hero if the layout allows.

## 3. The storyboard

The section is **pinned** (stays fixed on screen) while the user scrolls through it:

- **Desktop:** about **300vh** of scrolling (three screen-heights)
- **Mobile:** about **200vh**

The 4 steps below map to scroll progress from 0 to 1. Smooth the step boundaries so nothing jumps.

**Layout:**

- **Desktop (≥1024px):** two columns. The **animation stage on the left (about 60%)**; the **step text on the right (about 40%)**, where the active step is fully visible and the other steps are dimmed (still readable, at least 4.5:1 contrast).
- **Tablet:** the same two columns, with a narrower text column.
- **Mobile (<768px):** the stage on top (about 60% of the screen height); the active step's text below it. Non-active steps are collapsed to their title.

### Step 1 (progress 0.00–0.25): "Get your price"

- **Stage:** a flat cardboard box outline (a cross-shaped net) in the centre **folds into a closed parcel**: the side flaps rotate up, then the lid closes. Use 2D SVG transforms that fake 3D (skew and scale), or CSS 3D transforms on a few elements. Keep it simple and crisp.
- Then a strip of **tape** draws across the top (`stroke-dashoffset`), and a **shipping label** (a white rounded rectangle with the logo or wordmark and two grey lines representing text) slides onto the parcel and settles with a small overshoot.
- **Text:** `1. Get your price` — Enter where from, where to and the weight, and see your price instantly.

### Step 2 (progress 0.25–0.50): "We pick it up"

- **Stage:** the parcel shrinks and moves to the start city. A **dotted map of Europe** fades in behind it, with dots appearing from the centre outwards.
- A **pin drops** onto the start city with a small bounce.
- A **van built from SVG parts** assembles beside the pin, each part arriving from a different direction (staggered): the body slides in, then the two wheels roll in, then the **logo panel** fades onto the side, then the windows and a headlight glint. The parcel hops into the van.
- **Text:** `2. We pick it up` — Choose a pickup time that suits you. We collect from your door.

### Step 3 (progress 0.50–0.80): "Track it live"

- **Stage:** a **route line draws itself** from the start city to the destination, through one or two intermediate cities (default example: **Berlin → Brussels → Paris**). Make it a smooth curve along the map; it does not need to follow real roads.
- The **van follows the route line** as the user scrolls (`offset-path`, or GSAP MotionPath). The van turns to follow the route direction and stays upright. The wheels rotate in proportion to the distance travelled.
- **Country names light up** briefly as the van enters each country (Germany → Belgium → France): the dots inside each country turn brand orange, and a small country label fades in.
- A **distance counter** in a small pill in the corner: `[n] km · Example route Berlin → Paris`. The number rises from 0 to the real approximate road distance of the example route as the van moves.
  - The counter must say **"Example route"** and must **never** show business statistics (number of parcels, speed or on-time claims). Store the distance as a constant with a comment giving its source, and add it to `docs/CLAIMS_REGISTER.md`.
- **Text:** `3. Track it live` — Follow your parcel at every step, from pickup to delivery.

### Step 4 (progress 0.80–1.00): "Delivered"

- **Stage:** the van arrives and stops with a slight settle. The destination pin turns into a **check mark in a circle** (a morph, or a crossfade with a scale-up).
- A simple **door illustration** appears; the parcel moves from the van to the doorstep. A small celebratory burst of 6–8 brand-coloured dots, once only.
- **Text:** `4. Delivered` — Your parcel arrives at the door. That's it.
- **Button:** `Get your price →` — scrolls smoothly to the hero booking widget, then **moves keyboard focus to the "From" field**.
  - Smooth scrolling only when reduced motion is off; otherwise jump straight there.
  - The button must stay reachable even if the user scrolls fast.

### End

Once the section is finished it unpins and the page continues normally. **The final state (completed route, check mark, all text) stays visible** so a user scrolling back up sees a sensible picture.

## 4. Visual specification

**Colours** (use the tokens from the brief; never hard-code values):

- **Map dots:**
  - Inactive: `--color-border` (or a slightly darker neutral)
  - Active country: `--color-brand`
- **Route line:** `--color-brand`, about 3px, round caps. A faint "ghost" route in a light neutral can appear just before it draws.
- **Van:**
  - Body white, with a `--color-ink` outline (1.5–2px) or a soft shadow
  - Logo panel in `--color-brand`, with the wordmark or logo in white
  - Wheels in `--color-ink`
- **Parcel:** a warm kraft-brown cardboard tone (add it as a new token, `--color-kraft`), with darker flap edges. Label white.
- **Pins:**
  - Start pin: `--color-ink`
  - Destination pin: `--color-brand`
  - Check mark circle: `--color-brand-strong`, with a white check mark
- **Background:** `--color-surface`, optionally with a very soft radial `--color-tint` glow behind the stage.

**Style:**

- Flat and clean with soft shadows: modern product-illustration style, not photorealistic.
- Consistent line weights; rounded joins.
- **No text inside the SVG except map country labels.** Those labels are rendered as HTML or SVG `<text>` from the translation files, never baked into paths.

**Typography:** step numbers large and bold in brand orange; titles in the heading style; body text at least 16px in `--color-text`.

**Easing and timing:**

- Scroll drives everything; the animation follows the scrollbar directly (`scrub`), smoothed slightly (scrub smoothing ≈ 0.3–0.5s).
- **Exceptions that play once on their own** when their scroll point is reached: the pin bounce, the label overshoot and the delivery burst.

## 5. The dotted Europe map

- **Generate it at build time**, not in the browser:
  - Write a small Node script (for example `scripts/build-europe-dot-map.ts`) that takes Europe country shapes from an open-licensed dataset (Natural Earth, public domain), installed via npm or committed to the repo. **Never fetched from a CDN at runtime.**
  - Sample it on a grid (for example a 6–8px spacing on a ~1200px-wide map), and output **one optimised SVG** in which each dot belongs to a country group (`<g data-country="DE">`), so countries can light up.
- Commit the generated SVG (or a compact JSON of dot coordinates rendered by a component).
- **Size budget:** the map file is at most ~25 KB gzipped. If too heavy, reduce dot density or render the dots on a `<canvas>` from a compact coordinate array (still with the HTML fallback described in §7).
- **Projection:** a simple Europe-centred one (for example conic or Mercator cropped to Europe). Include all EU countries plus the UK, Switzerland and Norway.
- **City positions** (Berlin, Brussels, Paris and any later cities) are stored as projected coordinates in a config file, so the example route can be changed later.
- **Configurable route:** start city, waypoints and destination come from a config object, not hard-coded paths. Make an admin- or CMS-editable route a later option; log it in `DECISIONS.md`.

## 6. Technical implementation

**Stack:** Next.js + TypeScript + Tailwind, as in the brief.

**Structure:**

- Build the section as `components/home/ParcelJourney/`, with sub-components: `Stage`, `DotMap`, `Parcel`, `Van`, `RouteLine`, `Pins`, `Steps`, `DistancePill`, `useJourneyProgress`.
- Render it as a **client component** only for the animated stage. The **step text is rendered on the server** (normal HTML), so it's indexed by search engines and readable without JavaScript.

**Pinning:**

- Use **CSS `position: sticky`** inside a tall wrapper (300vh, or 200vh on mobile).
- **Do NOT use scroll-jacking or smooth-scroll libraries that take over the scrollbar** (no Lenis or Locomotive Scroll set to hijack scrolling; no `wheel` event `preventDefault`). Native scrolling must keep working with the mouse wheel, touchpad, touch, scrollbar dragging, Page Down/Up, Space, Home/End and arrow keys.

**Scroll progress:**

- Preferred: **GSAP + ScrollTrigger** (and MotionPath for the van), **installed from npm and bundled with the site**. GSAP is free for commercial use; record its license in `DECISIONS.md`. **No CDN.**
- Optional progressive enhancement: CSS scroll-driven animations (`animation-timeline: view()`) for simple fades, but the main story must behave the same in every supported browser (Chrome, Edge, Firefox, Safari on desktop and iOS, Android Chrome).
- Load GSAP **only for this section** (dynamic import when the section approaches the viewport, using IntersectionObserver with a generous `rootMargin`), so it isn't in the main homepage bundle.

**Performance rules:**

- Animate **only `transform` and `opacity`** (plus `stroke-dashoffset` for line drawing). No layout-triggering properties, and no animated filters or blurs on large areas.
- Use `will-change` only while the section is active, and remove it afterwards.
- No continuous `requestAnimationFrame` loops when the section is off-screen.
- **Total section weight** (JS for the section + SVG + CSS): **at most about 60 KB gzipped**, of which GSAP is the largest part. Keep our own code lean.
- Reserve the stage's dimensions with an `aspect-ratio`, so there is **zero layout shift**.
- The homepage must still score **Lighthouse ≥ 90 in all categories on mobile**. Measure before and after, and record the results in `DECISIONS.md`.

**Resizing and orientation:** recalculate on resize, orientation change and font-size change (debounced). Must work from **320px to 2560px+** wide and in landscape phones (for short viewports below about 500px tall, use the reduced pin length or the static fallback).

## 7. Accessibility (WCAG 2.2 AA, a legal requirement)

- **Semantic content:** the four steps are a real `<ol>` with headings (`<h3>`) and paragraphs inside a `<section>` with an `<h2>` (for example "How it works") and `aria-labelledby`.
- **The animated stage is decorative:** `aria-hidden="true"` and `role="presentation"`, with **no focusable elements inside**. It conveys nothing that isn't in the text.
- **Keyboard:** the section must never trap focus or block scroll keys. The "Get your price" button is a normal link or button in the tab order, with a visible focus style, and moves focus to the booking widget as described in §3.
- **Reduced motion** (`prefers-reduced-motion: reduce`):
  - **No pinning and no scroll animation at all.** Don't load GSAP.
  - Show a **static layout:** the finished map with the completed route, the van at its destination, the check mark, and the four steps as a normal list (desktop: map left, steps right; mobile: map above, steps below).
- **No JavaScript / script failure:** the same static layout as reduced motion. Build the static version first, then add the animation on top.
- **Contrast:** every text and UI element meets 4.5:1 (small text) or 3:1 (large text and graphical objects needed for understanding). Dimmed inactive steps must still pass 4.5:1.
- **Content stays visible** when zoomed to 200% and 400% (reflow), and with increased text spacing.
- **No flashing:** nothing flashes more than 3 times per second; the delivery burst is soft and plays once.
- **Language:** all text, including the distance pill and country labels, comes from the translation files. Country names use `Intl.DisplayNames` or translation keys per language. The distance uses the locale's number format.

## 8. Content and legal rules

- **No statistics or performance claims** anywhere in this section (no "10,000 parcels", "98% on time", "fastest" and so on).
- The distance counter is allowed **only** because it shows the real geographic distance of a clearly labelled example route. Use an honest approximate figure and record it in `docs/CLAIMS_REGISTER.md`.
- **Don't promise features that don't exist yet.** Step 3 ("Track it live") assumes live tracking is offered; if the answer to Open Question 1 changes that, the copy must change (for example to "Follow every step"). Mark the step copy as needing client confirmation in `OPEN_QUESTIONS.md`.
- **Pickup in Step 2:** only say "from your door" if door pickup is confirmed.
- **Translations** must not strengthen the claims.

## 9. Testing and definition of done

**Automated tests:**

- [ ] Unit tests for progress-to-step mapping and the route/city config.
- [ ] Playwright end-to-end test: scroll through the section with the **mouse wheel**, with **Page Down / Space / arrow keys**, and with **Tab** to the button. The page must keep scrolling at every point (assert that `scrollY` increases); the button must move focus to the booking widget's "From" field.
- [ ] Playwright test with **`reducedMotion: 'reduce'`**: no pinning (the section height equals its content height), GSAP not loaded, static layout visible.
- [ ] Test with **JavaScript disabled**: steps and static map visible.
- [ ] **axe** check on the section: no violations.
- [ ] Network check: **no requests to third-party domains** caused by this section.
- [ ] Visual regression screenshots at 320, 375, 768, 1024, 1440 and 1920px, in the start, middle and end states and in reduced motion.

**Manual checks:**

- [ ] Smooth on a mid-range Android phone and an iPhone (no dropped frames visible in the Performance panel during scrolling).
- [ ] VoiceOver (iOS/macOS) and NVDA read the heading, the four steps and the button in order, and nothing from the animation.
- [ ] Works in Chrome, Edge, Firefox and Safari (desktop and iOS).
- [ ] Homepage Lighthouse (mobile) ≥ 90 in all categories, measured after adding the section.

**Done when:**

- [ ] All the above pass.
- [ ] Every text string is in the translation files (at least German and English filled in; other languages marked for translation).
- [ ] `DECISIONS.md` records GSAP's license, the map data source and license, the bundle size before/after, and the Lighthouse results before/after.
- [ ] `OPEN_QUESTIONS.md` lists: the logo SVG, confirmation of live tracking and door pickup, and the preferred example route.
- [ ] `CLAIMS_REGISTER.md` includes the example route distance and its source.

## 10. Working approach

1. **First build the static version** (the reduced-motion / no-JS layout) with real HTML, the generated dotted map, the SVG van, the parcel and the pins. Show it to me before adding animation.
2. Then add pinning and the scroll timeline, one step at a time (Step 1 → 4).
3. Then add the mobile layout, reduced motion and the tests.
4. After each stage, give me a short summary with a screenshot or screen recording at desktop and mobile widths, and wait for feedback on the visual style before polishing.
