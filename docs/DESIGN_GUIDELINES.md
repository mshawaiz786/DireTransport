# Dire Transport — Design Guidelines

> **The single design system for every page**: marketing site, booking flow, tracking, customer portal and admin.
> If a page needs something this file doesn't cover, add it here first, then build it.
>
> **Order of authority:** design instructions given in chat → this file → `PROJECT_BRIEF.md` §14.
> **Source of truth for values:** `src/app/globals.css`. This file explains _how_ to use the tokens; never copy hex values into components.

---

## Contents

1. [Design principles](#1-design-principles)
2. [How to use this system](#2-how-to-use-this-system)
3. [Color](#3-color)
4. [Typography](#4-typography)
5. [Layout, spacing and responsiveness](#5-layout-spacing-and-responsiveness)
6. [Shape, elevation and layering](#6-shape-elevation-and-layering)
7. [Iconography](#7-iconography)
8. [Imagery](#8-imagery)
9. [Motion and immersive effects](#9-motion-and-immersive-effects)
10. [Component patterns](#10-component-patterns)
11. [Forms and data entry](#11-forms-and-data-entry)
12. [Page blueprints](#12-page-blueprints)
13. [Content and voice](#13-content-and-voice)
14. [Accessibility checklist](#14-accessibility-checklist)
15. [Pre-merge checklist for every page](#15-pre-merge-checklist-for-every-page)

---

## 1. Design principles

1. **Booking first.** Every page should make it easy to get a price and book. The quote widget is the hero of the product, not decoration. It should feel as instant as Wise's calculator.
2. **Bold and calm.** Big, confident headlines and one strong accent color, balanced by lots of white space. Orange is a highlight, not a background color.
3. **Immersive, never in the way.** Depth comes from parallax, scroll reveals and smooth page transitions. Motion must never delay the user, hide content, hijack scrolling or cost performance (§9).
4. **Honest by design.** No invented numbers, reviews, logos or claims (PROJECT_BRIEF §12). Layouts must look finished _without_ stats or testimonials, because those stay switched off until real data exists.
5. **One system everywhere.** The portal and admin use the same tokens, type and components as the marketing site, just denser.
6. **Accessible and responsive are not phases.** WCAG 2.2 AA and 320px → 2560px+ are part of "done" for every component.

---

## 2. How to use this system

| Layer         | Where                                        | Rule                                                                                                                                                                                                     |
| ------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens        | `src/app/globals.css` (`@theme` and `:root`) | Use token utilities: `bg-brand-strong`, `text-muted`, `rounded-card`, `shadow-floating`, `text-h2`, `max-w-content`, `ease-out-soft`. **No raw hex, px font sizes, or arbitrary z-index** in components. |
| Primitives    | `src/components/ui/`                         | `Button`, `Container`, `Section`, `SkipLink`, `VisuallyHidden`, `PlaceholderImage`. Build every page from these before adding new ones.                                                                  |
| Patterns      | `src/components/<domain>/`                   | Composed blocks (header, booking card, service card …) as described in §10. One component per pattern; pass content as props.                                                                            |
| Class merging | `cn()` from `@/lib/utils/cn`                 | Every component accepts `className` and merges it with `cn()`.                                                                                                                                           |
| Variants      | `cva`                                        | Visual variants (`variant`, `size`, `tone`) go in `cva`, not in ad-hoc conditionals.                                                                                                                     |

**When a token is missing:** add it to `globals.css` with a comment, add it to this file, and log the change in `docs/DECISIONS.md`.

---

## 3. Color

The palette is based on reference image 1 (white base, a single orange accent, near-black for headlines and dark sections), with the accessibility fixes from PROJECT_BRIEF §14.3. **It stays provisional until the client confirms the logo colors.** If they change, re-run the contrast checks in §3.3.

### 3.1 Palette

| Token               | Value                 | Tailwind                                 | Use                                                                                                                                      |
| ------------------- | --------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `brand`             | `#F05A28`             | `text-brand`, `bg-brand`, `stroke-brand` | Highlighted phrases in **large** headlines, icons, icon circles, illustrations, map routes, decoration. Orange text on dark backgrounds. |
| `brand-strong`      | `#F05A28`             | `bg-brand-strong`, `text-brand-strong`   | **All orange buttons**, links, small orange text, focus ring. Same value as `brand` (client: #F05A28 is the one primary color).          |
| `brand-stronger`    | `#D94A1C`             | `hover:bg-brand-stronger`                | Hover and pressed state for `brand-strong`.                                                                                              |
| `ink`               | `#111111`             | `text-ink`, `bg-ink`                     | Headlines, high-emphasis text, dark pills ("Anywhere" labels), the dark secondary button.                                                |
| `text`              | `#374151`             | `text-text` (body default)               | Body copy.                                                                                                                               |
| `muted`             | `#5F6673`             | `text-muted`                             | Secondary text, captions, the muted second line of headlines.                                                                            |
| `surface`           | `#FFFFFF`             | `bg-surface`                             | Page background, cards.                                                                                                                  |
| `surface-muted`     | `#F5F5F4`             | `bg-surface-muted`                       | Header pills (phone, language), input fills, chips, hover fills.                                                                         |
| `tint`              | `#F4F3F0` (Stone)     | `bg-tint`                                | Soft warm-neutral panels, tiles, placeholders, selected states. **No peach** (client, 2026-11-29).                                       |
| `border`            | `#E5E7EB`             | `border-border`                          | Card borders, dividers (decorative).                                                                                                     |
| `border-strong`     | `#858C98`             | `border-border-strong`                   | Form input borders and other borders that identify a control (must be 3:1).                                                              |
| `dark`              | `#0F0F0F`             | `bg-dark`                                | Testimonials section, footer, immersive dark bands.                                                                                      |
| `dark-raised`       | `#1C1C1C`             | `bg-dark-raised`                         | Cards and inputs on dark sections.                                                                                                       |
| `dark-border`       | `#2E2E2E`             | `border-dark-border`                     | Dividers on dark sections.                                                                                                               |
| `on-dark`           | `#F9FAFB`             | `text-on-dark`                           | Text on `dark`.                                                                                                                          |
| `on-dark-muted`     | `#D1D5DB`             | `text-on-dark-muted`                     | Secondary text on `dark`.                                                                                                                |
| `success` / `-soft` | `#15803D` / `#F0FDF4` | `text-success`, `bg-success-soft`        | Delivered, confirmed, valid.                                                                                                             |
| `warning` / `-soft` | `#935F08` / `#FEFCE8` |                                          | Delayed, needs attention.                                                                                                                |
| `error` / `-soft`   | `#B91C1C` / `#FEF2F2` |                                          | Failed, form errors.                                                                                                                     |
| `info` / `-soft`    | `#1D4ED8` / `#EFF6FF` |                                          | In transit, neutral notices.                                                                                                             |

> Changes from the first scaffold: `muted` darkened from `#6B7280` (4.48:1 on `tint`, failed) and `border-strong` darkened from `#9CA3AF` (2.54:1, failed the 3:1 rule for input borders).

### 3.2 The orange rule (most important rule in this file)

**Client decision (2026-11-28): `#F05A28` is the single primary color everywhere**, including buttons and links (the earlier darker `#C2410C` was removed). Known trade-off: white text on `#F05A28` is only **3.39:1**, below the WCAG AA 4.5:1 for normal-size text (see DECISIONS.md and Open Questions).

- **Buttons → `bg-brand-strong`** (now `#F05A28`) with `text-on-brand` (white). Always use the token, so the value can be changed in one place.
- **Orange words on white → `text-brand` only at large sizes** (≥24px regular or ≥18.66px bold: `text-h2` and up). Smaller orange text → `text-brand-strong`.
- **Orange text on `dark` → `text-brand`** (5.66:1). `brand-strong` on dark is only 3.7:1, so use it there only for non-text elements.
- Icons in solid orange circles: `bg-brand` with a white icon is fine (icons need 3:1 and get it).
- `bg-brand` behind text is allowed only with `text-ink` (5.57:1). Prefer not to.

### 3.3 Verified contrast pairs

| Foreground → background                                 | Ratio            | Allowed for                          |
| ------------------------------------------------------- | ---------------- | ------------------------------------ |
| `ink` on `surface` / `tint`                             | 18.9 / 17.0      | Everything                           |
| `text` on `surface` / `tint` / `surface-muted`          | 10.3 / 9.3 / 9.5 | Everything                           |
| `muted` on `surface` / `tint` / `surface-muted`         | 5.8 / 5.2 / 5.3  | Everything                           |
| `brand-strong` on `surface` / `tint`                    | 3.4 / 3.05       | Client-approved trade-off (AA large) |
| white on `brand-strong`                                 | 3.4              | Client-approved trade-off (AA large) |
| `brand` on `surface`                                    | 3.4              | **Large text, icons, graphics only** |
| `brand` on `dark`                                       | 5.7              | Everything                           |
| `on-dark` / `on-dark-muted` on `dark`                   | 18.3 / 13.0      | Everything                           |
| `border-strong` on `surface` / `tint` / `surface-muted` | 3.4 / 3.05 / 3.1 | Input borders                        |
| status color on its `-soft` background                  | ≥ 4.76           | Status text and badges               |

### 3.4 Color proportions

Per screen, roughly: **70–80% white/surface**, **10–20% ink/dark**, **≤ 10% orange**. One primary orange call to action per viewport. Dark sections (`tone="dark"`) are used as rhythm breaks: at most one per two light sections, and always for testimonials and the footer.

### 3.5 Gradients

Used sparingly, only these:

- **Photo scrim** (text on images): `bg-linear-to-t from-black/80 via-black/35 to-transparent`. Text sits in the bottom 40%. Required for every card with text on an image.
- **Tint panel fade**: `bg-linear-to-b from-tint to-surface` for soft sections like "Last mile".
- **Hero scrim on mobile**: `from-black/60 to-transparent` behind any text overlapping the hero image.

No rainbow, glassmorphism-on-photo or neon gradients.

### 3.6 Dark mode

The site supports **Light, Dark and System** (default: System). The choice is set with `ThemeSwitcher` (header dropdown on desktop, segmented control in the mobile menu and the booking footer) and stored in `localStorage` (`dt-theme`) only when the user picks Light or Dark.

- **Same token names, dark values**: `[data-theme="dark"]` in `globals.css` redefines every color token, so components never need `dark:` variants for normal colors. Write components with tokens and they work in both themes.
- **Inverted pairs**: anything on `bg-ink` uses `text-surface` (not `text-white`); anything on `bg-brand-strong` uses `text-on-brand`. In dark mode `brand-strong` stays `#F05A28` and `on-brand` stays white.
- **`text-white` is only allowed on photos (with a scrim) and on `bg-brand` icons.** Never on token surfaces.
- **Dark sections** (`bg-dark`) stay dark in both themes; in dark mode they get a `border-dark-border` edge so they don't merge with the page.
- `dark:` variant exists for the rare case a token can't express (e.g. the `<select>` chevron data URL).
- No flash of the wrong theme: `ThemeScript` sets `data-theme` before the first paint; `ThemeInit` covers pages rendered only on the client (404 shell).
- Switching animates colors for 280ms (skipped under reduced motion).

### 3.7 Dark theme contrast (verified)

| Foreground → background (dark)                          | Ratio                               |
| ------------------------------------------------------- | ----------------------------------- |
| `ink` #F5F5F4 on `surface` #121212                      | 17.2                                |
| `text` #D6D3D1 on `surface`                             | 12.6                                |
| `muted` #A8A29E on `surface` / `surface-muted` / `tint` | 7.4 / 6.6 / 6.7                     |
| `brand` #F05A28 on `surface`                            | 5.5 (allowed for text in dark mode) |
| `brand-strong` #F05A28 on `surface`                     | 5.5                                 |
| `on-brand` #FFFFFF on `brand-strong` (buttons)          | 3.4 (client-approved trade-off)     |
| `border-strong` #7A7A7A on `surface` / `surface-muted`  | 4.4 / 3.9                           |
| status colors on their `-soft` backgrounds              | ≥ 6.2                               |

---

## 4. Typography

**Family:** Inter v4 (self-hosted, variable weight 100–900 + optical size, Latin, Latin Ext, Greek and Cyrillic), taken from the client's design reference (2026-11-28). One family for everything. Optical sizing is automatic: large headings render in Inter's tighter Display design. Headings are **semibold (600) with negative tracking**, not extra-bold: that tight, calm look is the style of the reference. Fonts may never load from a third-party server.

### 4.1 Type scale

All sizes are fluid (`clamp()`) and scale smoothly from 320px to 1440px. Use the utility; it sets size, line height, weight and tracking together.

| Utility        | Size (320px → 1440px) | Weight  | Line height | Use                                                                        |
| -------------- | --------------------- | ------- | ----------- | -------------------------------------------------------------------------- |
| `text-display` | 36 → 72px             | 600     | 1.05        | Hero headline, big uppercase section statements. One per page at most.     |
| `text-h1`      | 32 → 52px             | 600     | 1.1         | Page title on non-home pages.                                              |
| `text-h2`      | 28 → 40px             | 600     | 1.15        | Section headlines.                                                         |
| `text-h3`      | 20 → 24px             | 600     | 1.3         | Card titles, benefit titles, sub-sections.                                 |
| `text-body-lg` | 18px                  | 400     | 1.6         | Intro paragraphs, hero support text.                                       |
| `text-body`    | 16px                  | 400     | 1.5         | Default body. **Never smaller for body copy.**                             |
| `text-sm`      | 14px                  | 500–600 | 1.4         | Eyebrow tags, labels, meta, table headers, captions. Never for paragraphs. |

Use `font-semibold` (600) for buttons, labels and nav. Tracking is built into the heading utilities (display −0.045em, h1 −0.035em, h2 −0.025em, h3 −0.015em); uppercase pattern-A headings override it with `tracking-tight` so capitals don't collide. Avoid `font-extrabold` except the text wordmark.

### 4.2 Headline patterns (from reference 1)

Use exactly these two patterns. Don't invent a third.

**A. Statement headline: uppercase, heavy, one orange phrase.**
For the hero and at most one or two big statements per page.

```tsx
<h1 className="text-display uppercase">
  Europe-wide delivery, <span className="text-brand">booked in seconds</span>
</h1>
```

- Uppercase only if the line is short (≤ ~6 words per line, ≤ 3 lines on mobile).
- Exactly **one** highlighted phrase, in `text-brand` (allowed because display text is large).
- Write the copy in normal case in `messages/*.json` and apply `uppercase` with CSS, so screen readers and translations are not affected.

**B. Section headline: Title Case (English), two tones.**
For most sections ("Shipping that works like you do", "We specialize in… / reliable and efficient…").

```tsx
<h2 className="text-h2">
  Delivery across Europe <span className="block text-muted">without the paperwork headache</span>
</h2>
```

- First line `text-ink`, optional second line `text-muted` on its own line (`block`).
- Centered for single-column intro sections, left-aligned when paired with a side paragraph.

### 4.3 Rules

- **One `<h1>` per page**, then a logical heading order. Choose the level by structure; the visual size comes from the utility.
- Measure: paragraphs `max-w-prose` (≈ 65 characters). Never full-width body text on desktop.
- `text-wrap: balance` is on for headings and `pretty` for paragraphs (set globally).
- Leave room for German and Polish: words are about 30% longer. Never set fixed widths or heights on text containers; never rely on a headline fitting on one line.
- Numbers in prices, tracking numbers and tables: `tabular-nums`.
- No text inside images. No text below 14px. No all-caps paragraphs.

---

## 5. Layout, spacing and responsiveness

### 5.1 Breakpoints (mobile-first)

| Name   | Min width | Typical device                   |
| ------ | --------- | -------------------------------- |
| (base) | 0         | Phones from 320px                |
| `xs`   | 360px     | Common Android phones            |
| `sm`   | 640px     | Large phones landscape           |
| `md`   | 768px     | Tablets portrait                 |
| `lg`   | 1024px    | Tablets landscape, small laptops |
| `xl`   | 1280px    | Laptops                          |
| `2xl`  | 1536px    | Desktops                         |
| `3xl`  | 1920px    | Large and ultra-wide screens     |

Write base styles for 320px, then add breakpoints upward. Never write desktop-first overrides.

### 5.2 Containers and gutters

Content sits in a **centred column** (client request); full-bleed media still spans the screen. Two CSS variables:

- `--gutter` (page content, footer): 16px phones · 24px ≥640px · 32px ≥768px · grows from 48px at 1024px to **225px from 1600px** up.
- `--gutter-app` (header bars, portal and admin shells): 16 · 24 · 32 · 48px (≥1024) · grows from 48px at 1280px to **200px from 1600px** up. It can't be 200px on smaller screens because the desktop nav needs ~1180px.

| Container size      | Side space                             | Use                                             |
| ------------------- | -------------------------------------- | ----------------------------------------------- |
| `content` (default) | `--gutter`                             | All sections, footer                            |
| `wide`              | `--gutter-app`                         | Header bars, portal / admin shells              |
| `prose`             | max 672px text (gutters added outside) | Articles, forms, error pages; legal text column |

- Text blocks keep a readable measure (`max-w-prose`).
- **Full-bleed media** (hero image) sits outside `<Container>`; overlays (booking card) sit inside a `<Container>` so they align with the gutter.
- **Carousels can run off the right edge** (`<Carousel bleedRight>`); their section uses `overflow-x-clip`.
- Never hard-code side padding: use `px-(--gutter)` / `-mx-(--gutter)`.

### 5.3 Spacing

Use Tailwind's 4px scale. Preferred steps: **4, 8, 12, 16, 24, 32, 48, 64, 96, 128px** (`1, 2, 3, 4, 6, 8, 12, 16, 24, 32`). Avoid odd values (`5`, `7`, `9`, `11`).

| Relationship                  | Spacing                                                     |
| ----------------------------- | ----------------------------------------------------------- |
| Eyebrow tag → headline        | `mt-3` / `mt-4`                                             |
| Headline → intro paragraph    | `mt-4` (mobile) / `mt-6`                                    |
| Intro → content (cards, grid) | `mt-10` → `lg:mt-16`                                        |
| Cards in a grid               | `gap-4` → `sm:gap-6` → `lg:gap-8`                           |
| Inside cards                  | `p-5` → `sm:p-6` → `lg:p-8`                                 |
| Between sections              | `<Section spacing="md">` (default): 56 → 64 → 96px vertical |

### 5.4 Grid patterns

| Pattern                 | Base                                         | `md`                  | `lg`+                                              |
| ----------------------- | -------------------------------------------- | --------------------- | -------------------------------------------------- |
| Service cards           | horizontal scroll-snap carousel with buttons | 2 columns or carousel | 4 columns / carousel                               |
| Benefits ("Why us")     | image, then 1 column                         | image + 2×2 grid      | image (5/12) + 2×2 grid (7/12)                     |
| Header + side paragraph | stacked                                      | stacked               | headline 7/12, paragraph 5/12, aligned to baseline |
| Stats / feature ring    | 2×2 grid, no ring                            | 2×2 grid              | items around the central image                     |
| Footer                  | stacked accordions or 1 column               | 2 columns             | 4–5 columns                                        |

### 5.5 Responsive rules (non-negotiable)

- **No horizontal scrolling at any width** from 320px, in portrait and landscape, and at 400% zoom. Carousels scroll inside their own container.
- Flex/grid children that contain text get `min-w-0` so long German words and URLs can wrap. Use `break-words` on user content (addresses, emails, tracking numbers).
- Images use `next/image` with `sizes` for every breakpoint and a fixed aspect ratio, so layout never shifts.
- Use `dvh`/`svh` rather than `vh` for full-height sections (mobile browser bars). Hero max height: `min(100svh, 56rem)`.
- Touch targets: 44×44px for primary actions, 24×24px minimum for everything else.
- Hover effects must have a non-hover equivalent (`focus-visible`, visible by default on touch).
- Test at 320, 360, 375, 390, 414, 768, 834, 1024, 1280, 1440, 1920 and 2560px.

---

## 6. Shape, elevation and layering

### 6.1 Radius

| Token              | Value | Use                                                                |
| ------------------ | ----- | ------------------------------------------------------------------ |
| `rounded-pill`     | full  | Buttons, eyebrow tags, header pills, chips, segmented tabs, badges |
| `rounded-card`     | 16px  | Cards, booking card, image frames, panels, dialogs                 |
| `rounded-card-sm`  | 12px  | Inputs, small cards, dropdown menus, toasts, table containers      |
| `rounded-md` (6px) |       | Checkboxes, tiny elements                                          |

Nested radius: an inner element's radius = outer radius − padding (e.g. an image inside a 16px card with 8px padding gets 8px).

### 6.2 Elevation

| Level | Style                  | Use                                                                                |
| ----- | ---------------------- | ---------------------------------------------------------------------------------- |
| 0     | `border border-border` | Default cards on white                                                             |
| 1     | `shadow-card`          | Cards on tint, hover state of level-0 cards                                        |
| 2     | `shadow-floating`      | Floating booking card, dropdowns, popovers, sticky header after scrolling, dialogs |

Never stack more than one shadow level on a card. No colored shadows.

### 6.3 Layering (z-index)

Use only the scale in `globals.css`, e.g. `z-(--z-sticky)`:
`--z-raised` 10 (booking card over hero) · `--z-sticky` 40 (header) · `--z-overlay` 60 (mobile menu, drawer backdrop) · `--z-modal` 70 · `--z-toast` 80 · `--z-skip-link` 100.

**Focus must never be hidden** behind the sticky header or a banner (WCAG 2.4.11). `scroll-padding-top` uses `--header-height`; update that variable if the header height changes.

---

## 7. Iconography

- **Library:** `lucide-react`, imported per icon (`import { Truck } from "lucide-react"`). Bundled, never from a CDN.
- **Stroke:** default 2; use `strokeWidth={1.75}` for icons at 24px and above.
- **Sizes:** 16px (inline with small text), 20px (buttons, inputs; the `Button` default), 24px (feature icons, nav), 32–40px (illustrative).
- **Icon circle** (feature and stat items from reference 1): 48px circle (`size-12`), `bg-brand text-white` or `bg-ink text-white`, icon 22–24px.
- **Decorative icons** get `aria-hidden="true"`. Icon-only buttons need a translated `aria-label` or `<VisuallyHidden>` text.
- **Brand icons** (logo mark, custom illustrations) are not drawn by the agent: request them in `docs/IMAGE_REQUESTS.md`.
- Status is never shown with color alone: pair `CheckCircle2`, `AlertTriangle`, `XCircle`, `Info` with the status text.

---

### 7.3 Country flags

Every country mention that names a country shows its flag: `<Flag code="FR" />` (`src/components/ui/flag.tsx`). Inline SVG on a 3:2 tile, bundled (no CDN, no emoji, which Windows renders as letters). Flags with a coat of arms use a simplified emblem. Always decorative (`aria-hidden`), next to the country name, never instead of it. Size follows the text (`h-[1em]`); in country selects (`SelectField flag=…`, booking widget) it sits inside the field at the left.

## 8. Imagery

### 8.1 Art direction (from reference 1 and 2)

- Real-feeling **photography of European logistics**: vans, parcels, couriers, city streets, loading bays. Warm daylight or golden hour, slightly desaturated, with the orange of the brand appearing naturally (livery, parcel tape, safety vests).
- **Branded object image** (reference 1's orange container → a Dire Transport van, parcel or box), cut out on white and placed to break the section grid.
- **No global/ocean/air imagery** unless the client confirms those services. "Global" becomes "Europe".
- **No fleet, depots or staff imagery the business doesn't have** (Open Question 1).
- All images come through `docs/IMAGE_REQUESTS.md`; until then use `<PlaceholderImage>` at the final aspect ratio.

### 8.2 Aspect ratios

| Use               | Mobile   | Tablet | Desktop                                |
| ----------------- | -------- | ------ | -------------------------------------- |
| Hero              | 4:5      | 4:3    | 16:9 (frame capped at `max-h-[56rem]`) |
| Service card      | 3:4      | 3:4    | 3:4                                    |
| "Why us" image    | 4:3      | 4:5    | 4:5                                    |
| Blog / guide card | 16:10    | 16:10  | 16:10                                  |
| Open Graph        | 1200×630 |        |                                        |

### 8.3 Treatment

- Image frames: `rounded-card overflow-hidden`, with `bg-tint` behind while loading.
- Text on an image always sits on the photo scrim (§3.5) and is checked for contrast against the lightest part of the photo.
- `next/image` only, AVIF/WebP, `priority` for the hero (LCP), lazy loading for everything else, explicit `sizes`.
- Alt text is translated via messages. Decorative images use `alt=""`.

### 8.4 Logo

- Built from the Brand Book v1.0 construction in `src/components/brand/brand-symbol.tsx` (stem 14 units, gap 6, planes 22 units at 51°) until the master SVG files arrive (Open Question 11). Swap the markup for the master file then.
- `Logo` = symbol + "Dire Transport" in Inter 800. Colourways: **full** on light (Ink stem, Dire Orange upper plane, Deep Orange lower plane), **reversed** on dark (white stem, lower plane #FF8A5C). Tokens `--color-logo-stem` / `--color-logo-lower` switch automatically with the theme.
- Never stretch, recolour, outline, rotate or put the logo on busy backgrounds (Brand Book p.10). Below 120px wide use the symbol alone.

### 8.5 Brand patterns and branded containers

Brand Book v1.0 pp.16–19. Every pattern is **decorative** (`aria-hidden`), used **sparingly** and **never behind text**. All are inline CSS/SVG in `globals.css` (no external files or requests).

| Utility / component | Brand book name | Use on                               | Where it is used now                          |
| ------------------- | --------------- | ------------------------------------ | --------------------------------------------- |
| `pattern-dots`      | Dot matrix      | light or dark, masked to fade out    | Home hero backdrop, Home About container tile |
| `pattern-route`     | Route           | dark panels, masked away from text   | available                                     |
| `pattern-arrows`    | Arrow field     | Stone tiles                          | Page-hero container tiles (`PageHero art`)    |
| `pattern-stem`      | Stem rhythm     | thin strips (4–8px)                  | Footer top edge                               |
| `pattern-fold`      | Fold            | orange panels only                   | available                                     |
| `pattern-fold-line` | Fold line       | documents, forms                     | available                                     |
| `pattern-tape`      | Tape            | narrow orange strips                 | available                                     |
| `cut-51`            | Diagonal cut    | panel corners, always the logo's 51° | available                                     |
| `<FoldMark>`        | The fold        | small accent, top corner of a tile   | Home About container tile                     |

**Branded containers** (`<ContainerArt name="…">`, client assets in `public/images/brand/`, transparent WebP):

- Large design objects that break the grid, like reference 1's hanging container. Decorative (`alt=""`); the headline carries the meaning.
- Placed on Stone (`bg-tint`) tiles with a quiet pattern, or on dark panels. Never on photos.
- Hanging containers (`hanging-orange`, `hanging-black`) hang from the **top edge** of their tile (crane hook cut by the edge) and get `swing`: a small scroll-linked swing, off under reduced motion, never a loop (§9.6).
- Current use: Home About (`hanging-orange`), Services hero (`stack`), About hero (`hanging-black`), Pricing hero (`open-doors`). `ground-orange` is spare.
- Containers suggest freight; they are used as **brand objects**, not as a claim about the fleet or services (client instruction 2026-11-28, DECISIONS).

---

## 9. Motion and immersive effects

The site should feel **smooth, layered and alive**: content rises in as you scroll, images move at a different depth (parallax), pages flow into each other, and every control responds instantly. It must also stay **fast (Lighthouse 90+), accessible and never in the user's way.**

### 9.1 Motion principles

1. **Purposeful.** Motion explains (where something came from, what changed, what to do next) or adds depth. Never motion for its own sake on functional screens (booking steps, portal, admin): there it is limited to feedback and transitions.
2. **Fast to respond, gentle to arrive.** Feedback under 100–180ms; arrivals use `ease-out-soft`; nothing the user waits on takes longer than 480ms.
3. **Content is never hidden behind animation.** Reveals are progressive enhancement: if the browser can't animate, or the user prefers reduced motion, content is simply there.
4. **Compositor only.** Animate `transform`/`translate`/`scale`/`rotate`, `opacity` and `clip-path`. Never animate `width`, `height`, `top`, `left`, `margin`, `box-shadow` (fade a pseudo-element's opacity instead) or `filter: blur()` on large areas.
5. **Native first, zero JS by default.** CSS transitions, CSS scroll-driven animations and the View Transitions API cover almost everything without shipping JavaScript.

### 9.2 Motion tokens

| Token              | Value | Use                                                                    |
| ------------------ | ----- | ---------------------------------------------------------------------- |
| `--motion-instant` | 100ms | Color and background changes on hover/press                            |
| `--motion-fast`    | 180ms | Buttons, inputs, toggles, small icons                                  |
| `--motion-base`    | 280ms | Menus, tabs indicator, accordions, card hover lift, booking step slide |
| `--motion-slow`    | 480ms | Page transitions, drawers, large panels                                |
| `--motion-slower`  | 800ms | Hero entrance, decorative sequences                                    |

| Easing             | Utility            | Use                                                                                  |
| ------------------ | ------------------ | ------------------------------------------------------------------------------------ |
| `ease-out-soft`    | `ease-out-soft`    | **Default.** Anything appearing or responding.                                       |
| `ease-in-out-soft` | `ease-in-out-soft` | Moving between two positions (tab indicator, carousel slide).                        |
| `ease-in-soft`     | `ease-in-soft`     | Elements leaving (fade-out, closing menus).                                          |
| `ease-spring`      | `ease-spring`      | Tiny overshoot for toggles, badges, the price update pulse. Never on large elements. |

Usage: `transition-colors duration-(--motion-fast) ease-out-soft`.

### 9.3 Motion catalog

| Effect                          | How                                                                                                   | Where                                                             | Notes                                                                                                                                                                                                                        |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scroll reveal** (fade + rise) | `reveal` utility (CSS scroll-driven animation, `animation-timeline: view()`)                          | Section headings, paragraphs, cards, grid items                   | Stagger siblings with `style={{ "--reveal-index": i }}` (0–5, then reset). Max 6 in a sequence.                                                                                                                              |
| **Scale reveal**                | `reveal-scale`                                                                                        | Images, the branded object image, map, app mockup                 |                                                                                                                                                                                                                              |
| **Parallax**                    | `parallax` on an `<Image>` inside an `overflow-hidden` frame                                          | Hero image, "Why us" image, service card images, full-bleed bands | Depth 8% (mobile) / 12% (≥1024px) via `--parallax-distance`. Only on media, **never on text or form controls**. Max 2–3 parallax layers per viewport.                                                                        |
| **Layered hero depth**          | Hero photo `parallax`; headline static; booking card static and `z-(--z-raised)`                      | Home hero                                                         | The booking card must never move while being used.                                                                                                                                                                           |
| **Page transition**             | React `<ViewTransition>` with `enter="page-fade" exit="page-fade"` around page content                | All page navigations                                              | Old page fades out (180ms), new page rises in (480ms). The header (`viewTransitionName: "site-header"`) stays still.                                                                                                         |
| **Booking step transition**     | `<ViewTransition>` with `step-forward` / `step-back` and `transitionTypes` on the Continue/Back links | Booking flow steps                                                | Horizontal slide = direction. Focus moves to the new step's heading.                                                                                                                                                         |
| **Shared element morph**        | `<ViewTransition name={…}>` on matching elements                                                      | Service card → service page hero; shipment row → shipment detail  | Optional polish, only when both sides exist.                                                                                                                                                                                 |
| **Map route lines**             | `route-line` utility on SVG `<path pathLength="1">`, stagger with `--route-index`                     | Europe map section                                                | Draws once, when the map scrolls into view (wrap it in `<InView>` from `src/components/ui/in-view.tsx`). If any part loops for more than 5s, show a Pause button that sets `data-motion-paused` on the section (WCAG 2.2.2). |
| **Hover lift**                  | `transition-transform hover:-translate-y-1` + fade in a shadow layer                                  | Service cards, blog cards                                         | Also on `focus-visible`. Image inside scales `1.03` over `--motion-base`.                                                                                                                                                    |
| **Button feedback**             | Background color change (`--motion-instant`), `active:scale-[0.98]`                                   | All buttons                                                       |                                                                                                                                                                                                                              |
| **Tabs indicator**              | Sliding underline/pill with `translate` + `ease-in-out-soft`                                          | Booking widget tabs (Send / Track), portal filters                |                                                                                                                                                                                                                              |
| **Live price update**           | Number crossfade + `ease-spring` pulse on the price                                                   | Quote widget                                                      | Announce the final price via `aria-live="polite"`, debounced; don't announce every keystroke.                                                                                                                                |
| **Skeletons**                   | Static `bg-surface-muted` blocks with a gentle opacity pulse (1.6s)                                   | Loading prices, tracking, portal lists                            | The pulse stops under reduced motion.                                                                                                                                                                                        |
| **Menus, dialogs, drawers**     | Opacity + 8px translate (`--motion-base`), backdrop fade                                              | Mobile menu, language switcher, dialogs                           | Exit faster than enter.                                                                                                                                                                                                      |

### 9.4 Page transitions: implementation

React 19 / Next 16 support view transitions with no configuration and no extra JavaScript library. The CSS classes (`page-fade`, `step-forward`, `step-back`) are already defined in `globals.css`.

```tsx
import { ViewTransition } from "react";

// In each page.tsx (not in a layout: layouts don't re-render on navigation)
<ViewTransition enter="page-fade" exit="page-fade" default="none">
  {/* page content */}
</ViewTransition>;
```

Booking steps use transition types: `<Link href="/book/details" transitionTypes={["step-forward"]}>` and map them with `enter={{ "step-forward": "step-forward", "step-back": "step-back", default: "none" }}` (same for `exit`). Create a shared `components/motion/page-transition.tsx` wrapper the first time this is used, so every page uses the same one.

### 9.5 When JavaScript animation is allowed

Only when CSS can't do it (drag gestures, physics, complex sequences synced with state). Then:

- Use **Motion** (`motion/react`) with `LazyMotion` + `domAnimation` and the `m` component, **inside a client component only**, never on server-rendered marketing sections by default.
- Check `useReducedMotion()` and fall back to no movement.
- Log the reason in `docs/DECISIONS.md`.

**Not allowed:** smooth-scroll / scroll-hijacking libraries (Lenis, Locomotive and similar: they break keyboard, find-in-page and screen readers and add input lag), GSAP ScrollTrigger on landing pages, Three.js/WebGL, Lottie files over 50 KB, autoplaying video backgrounds, cursor-follower effects, animation on scroll that blocks the page (pinning more than one viewport).

### 9.6 Reduced motion and performance rules

- `prefers-reduced-motion: reduce` → no parallax, no reveals, no slides; content shows immediately; page transitions become a 120ms crossfade. All of this is already handled globally in `globals.css`; don't override it.
- Browsers without scroll-driven animation support get static content (no polyfill, no JS fallback).
- Any animation longer than 5 seconds, or looping, has a visible pause control.
- No flashing more than 3 times per second.
- Never animate the LCP element in a way that delays it (the hero image is visible immediately; only its parallax transform changes).
- Use `will-change` only on elements actually animating (the `parallax` utility sets it), never globally.
- Motion budget per viewport: one parallax image, one group of reveals, one decorative loop at most.
- Check every animated page in Chrome DevTools → Performance with 4× CPU throttling: no long tasks from animation, INP < 200ms, CLS < 0.1.

---

## 10. Component patterns

Each pattern below is the only way that element appears on the site. Build it once in `src/components/`, then reuse it.

### 10.1 Eyebrow tag

The small rounded label above section headlines ("Services", "Why us", "About us").

- White pill with a leading orange dot (Lumi reference, 2026-11-28): `rounded-pill border border-border bg-surface shadow-soft text-sm font-medium text-ink` + `before:` 6px `bg-brand` dot. The dot is decorative.
- On `dark` or photos: `tone="onDark"` (`border-white/15 bg-white/10 text-on-dark`).
- One or two words, sentence case. It labels the section; it is not a heading (`<p>`, not `<h*>`).

### 10.2 Buttons

`Button` / `buttonVariants` in `src/components/ui/button.tsx`.

| Variant                       | Use                                                                     |
| ----------------------------- | ----------------------------------------------------------------------- |
| `primary` (`bg-brand-strong`) | The main action per view: Continue, Get a price, Book                   |
| `dark` (`bg-ink`)             | Calm main action next to orange: header "Log in", hero "See all prices" |
| `secondary` (outlined)        | Second action next to a primary                                         |
| `ghost`                       | Tertiary actions, toolbars, header items                                |
| `inverse` (white)             | Primary action on `dark` sections or images                             |
| `link`                        | Inline text actions                                                     |

- **Arrow chip** (`<ButtonArrow>`, Lumi reference): a 32px round chip with `ArrowRight` as the last child of a pill button (`pr-1.5`); `tone="light"` on dark/orange buttons, `tone="dark"` on `inverse`. Use for forward actions only.
- Sizes: `sm` 36px (dense tables, admin only), `md` 44px (default), `lg` 52px (hero, booking Continue).
- Full width on mobile for primary form actions (`fullWidth` below `sm`).
- Label = verb + noun ("Get a price", "Track shipment"). The final booking button says the order costs money (PROJECT_BRIEF §5.2).
- Icons: trailing `ArrowRight` for forward actions, leading icon for others. Loading state: spinner replaces the leading icon, label stays, `aria-busy="true"`.

### 10.3 "Learn more" arrow link

From reference 1's benefit grid: `text-brand-strong font-semibold text-sm` + a 20px `bg-brand-strong` circle with a white `ArrowRight` (12px). On hover the arrow moves 2px right. The link text must be descriptive for screen readers: add `<VisuallyHidden>` text ("about live tracking").

### 10.4 Header

- Height `--header-height` (72px mobile, 80px desktop). Sticky; transparent over the hero at the top, then `bg-surface/90 backdrop-blur shadow-card` after scrolling (transition `--motion-base`). `viewTransitionName: "site-header"`.
- Desktop (≥1280px, `xl`, redesign 2026-11-28, Lumi / Logistiqo reference): full-width translucent bar (`bg-surface/75 backdrop-blur`, border appears on scroll). Logo left · **segmented nav pill centred** (`rounded-pill border bg-surface-muted p-1`; items `text-sm text-muted`, the current page is a raised white chip `bg-surface shadow-soft text-ink`) · right: phone icon button (≥1696px) · language pill (text names, **no flags**) · theme switch · `dark` "Log in" button with arrow chip. Mobile and tablet keep the same bar with the menu button.
- Below 1280px: logo · Log in (icon only below 360px) · menu button (44px). The breakpoint is 1280px because German labels don't fit at 1024px. The menu opens as a full-height panel (`z-(--z-overlay)`), focus trapped, Escape closes, body scroll locked, nav links at `text-h3` size, phone and language at the bottom.
- Help and contact links appear in the same place on every page (WCAG 3.2.6).

### 10.5 Hero with framed booking card (redesign 2026-11-28)

Client chat instruction overrides pattern A here: the hero headline is **sentence case** `text-display` with one orange phrase (Lumi / Tracklane reference).

- Backdrop: faint `bg-grid` masked to fade out + one `glow-brand` blob (decorative, `aria-hidden`).
- Desktop (lg+): two columns. Left (7/12 at xl): eyebrow pill → headline → `text-body-lg text-muted` intro → `dark` "See all prices" + arrow chip and `secondary` "Track a parcel" → three trust points with icon chips. Right (5/12): the **booking card inside a glass frame** (`rounded-[card+8px] border bg-surface/60 p-2 shadow-glow backdrop-blur`) with an orange halo behind; two decorative feature chips beside it from `2xl` (`aria-hidden`, the trust list says the same).
- Below: a **wide rounded photo banner** (`rounded-panel`, 21:9 desktop / 16:9 tablet / 4:5 phones, `parallax`, scrim) with a short caption and the **example tracking card** (`TrackingPreview`, from `md`). That card is always labelled "Example", uses a sample number, and shows no dates.
- Mobile: badge → headline → intro → actions → trust → booking card → banner. The card is never covered.

### 10.6 Booking card (quote widget)

- Segmented tabs at the top: **"Send a parcel" (default) | "Track"**, pill-shaped, sliding indicator.
- Send: delivery scope toggle ("Within a country" default / "To another country"; native radios, submitted as `scope`) → _within a country:_ one country + From/To postcodes; _to another country:_ From (country + postcode) → To (country + postcode) → weight category chips (pill toggles, 44px tall, wrap on small screens) → live price block → `lg` primary "Continue" (full width).
- Track: tracking number input (supports several, one per line or comma-separated) → "Track" primary button → "Need help?" link.
- Inputs inside the card: `bg-surface-muted`, no visible border until focus, but with a 3:1 boundary (`border-border-strong`) for accessibility.
- Width: full width on mobile, 420–460px on desktop.

### 10.7 Service card

- Framed white card (Neoteric / Logistiqo reference, 2026-11-28): `rounded-card border bg-surface p-2 shadow-soft` (hover `shadow-card`), 4:3 photo in a `rounded-card-sm` frame with hover scale, then title (`text-h3`) + description (`text-muted`) and a 40px round `ArrowUpRight` chip (`bg-ink`, turns `bg-brand-strong` and rotates 45° on hover).
- The whole card is one link (title is the link, stretched with `after:absolute after:inset-0`).
- Desktop: 4 in a row or a carousel; mobile: horizontal scroll-snap carousel with visible Previous/Next buttons (not swipe-only) and keyboard support.

### 10.8 Benefit grid ("Why us")

- Redesign 2026-11-28 (Logistiqo reference): one `rounded-panel bg-dark` panel with the photo behind a strong left-to-right scrim. Left: `onDark` eyebrow, white two-tone headline, intro, `inverse` "Get a price" button. Right: benefits stacked as white cards (icon chip `bg-tint`, title, text, arrow link).
- Only true statements (PROJECT_BRIEF §12.4): "Instant price, no hidden fees", "Live tracking", "Secure payment", "Hosted in the EU, GDPR-compliant".

### 10.9 About statement + bento (replaces reference 1's stats)

- Redesign 2026-11-28 (Neoteric reference): a large two-tone statement as the `h2` (`text-h2 font-medium`, one orange phrase, the rest `text-muted`), the client's description beside it, then a bento row: dark card (icon + true statement, 1/3) and the branded object photo with the four features as white pills over it (2/3).
- Each item is a short **true statement**, not a number.
- When real numbers exist and the admin switch is on, the same slots show stats computed by the system. **Never type numbers in by hand; no animated counters with made-up values.**

### 10.10 Tint panel ("Delivering the last mile right")

`rounded-card bg-linear-to-b from-tint to-surface`, centered eyebrow tag + pattern B headline + paragraph, followed by an illustration or the map. Used once per page at most.

### 10.11 Europe map

Hand-built SVG of Europe (no map tiles on marketing pages), `fill-tint` countries with `stroke-border`, served countries `fill-brand/15`, route lines `stroke-brand route-line`, city dots `fill-brand`. Dark pill labels (`bg-ink text-on-dark rounded-pill text-sm`). On mobile the map is scaled to fit, never horizontally scrolled; a text list of served countries is always available as an accessible alternative.

### 10.12 Testimonials (dark), hidden until verified reviews exist

`Section tone="dark"`, eyebrow + pattern B headline, white review cards (`bg-surface text-text rounded-card p-6`) in a carousel with Previous/Next buttons. Shows the review provider's name and how reviews are verified. **Switched off by default (`siteConfig.features.reviews`).** The page must look complete without it.

### 10.13 Footer (dark)

`bg-dark` with a soft `glow-brand` at the top and an oversized decorative wordmark (`text-mega text-white/[0.06]`, `aria-hidden`) at the very bottom (Neoteric reference). Columns: brand + short description + real address · Services · Company · Help · Legal (Impressum, Privacy, Terms, Cancellation policy, Accessibility, Cookie settings). App badges (if switch on), payment method logos (when the provider is confirmed), "Hosted in the EU" statement, language switcher. Divider `border-dark-border`. Bottom row: © year + legal name. On mobile, columns stack; link groups may become accordions.

### 10.14 App store badges

Official Apple and Google badges only, at the sizes their guidelines require, side by side (stacked below 360px). Desktop: QR code next to the badges. **Rendered only when the app switch is on and the URL exists.** Never "coming soon".

### 10.15 Status badges and tracking timeline

- Badge: `rounded-pill px-3 py-1 text-sm font-semibold`, `bg-{status}-soft text-{status}` + icon + label.
- Timeline: vertical on all sizes, completed steps `bg-brand-strong` dots with a check icon, current step `ring-4 ring-tint` pulse (static under reduced motion), future steps `border-border-strong` outline, timestamps formatted per locale with `Intl`.

### 10.16 Portal and admin

Same tokens, denser: `Section spacing="sm"`, `text-h2` page titles via `PageHeader` (no display type), tables in `rounded-card-sm border border-border` containers. Tables turn into stacked cards below `md`. No parallax or scroll reveals; only feedback, skeletons and page transitions.

**App shell for portal and admin** (client design reference, 2026-11-28). Both use `AppShell` + `ShellNav` + `ShellIdentity` + `ShellSearch` from `src/components/layout/app-shell.tsx` / `shell-nav.tsx`; never build a third shell. Admin differences: identity card = shield icon + "Admin panel"; nav groups Operations / Business / System; the Orders badge counts delivery problems; search goes to `/admin/orders?q=`; sidebar footer has View website + Log out; dashboard = KPIs → latest orders panel (2/3) + Needs attention and Top routes (bar = share of the busiest route, decorative) (1/3).

Shell details:

- Page background is `bg-canvas` (soft grey); **every content container is a white card**: `rounded-card border border-border bg-surface` — flat: **no shadows** on portal/admin cards, tiles, panels, tables or the identity card; the border alone separates them from the canvas. Table headers are label rows (`text-sm font-medium text-muted`, normal case, `py-3`), white with a bottom border, never `bg-surface-muted` (it is nearly the canvas grey). Never leave a bordered box transparent on the canvas.
- **Sidebar (≥1024px, Shippera reference 2026-11-28):** full height, sticky, `w-68`, white with a right border. Top to bottom: logo (with bottom border, aligned to the top bar) · grouped nav with section labels (`text-sm uppercase tracking-wider text-muted`, plain text, not headings) · Help / View website / Log out · **identity card at the very bottom** (ink initials avatar with a `ring-4 ring-surface-muted`, name, account type, links to Profile). Active item (sidebar and the <1024px bar, also the legal-page sidebar): `bg-active-dark` utility (dark → `dark-raised` gradient with a faint orange corner glow and a hairline) + `text-on-dark` semibold + orange icon; hover styles are skipped on the active item. Count badges: dark pill (`bg-ink text-surface`), orange (`bg-brand`) on the active item, with a screen-reader phrase ("4 active").
- **Top bar:** sticky, translucent white. Search field (`rounded-card-sm bg-surface-muted/60`, GET to the list page, from `md`) with a **working ⌘K / Ctrl K shortcut** (`SearchShortcut`: focuses the field; the hint is `aria-hidden`, the input has `aria-keyshortcuts`). Then Book courier (portal), language, theme, avatar menu.
- **Padding:** fixed `px-4 → px-10`, not `--gutter-app` (the 200px marketing gutters don't fit next to a sidebar).
- **`PageHeader`:** `text-2xl → sm:text-3xl` semibold title + muted intro, actions on the right, bottom border. Admin shows the reporting month as a non-interactive chip (computed from the data).
- **`StatCard` (KPI):** header strip (icon chip + label, bottom border) → big value (`text-metric`) → optional trend line (arrow icon + signed value in `text-success` / `text-error` + "vs last month") or a sub-line → optional `SparkBars` on the right (last 8 weeks, newest bar solid orange). Trends and series are **computed by `src/lib/dashboard/metrics.ts`** from the API records (month vs previous month); never typed in.
- **`PanelCard`:** icon chip + `text-lg` title + muted meta, optional action link on the right.
- **Customer dashboard:** header → 4 KPIs (active, delivered this month, spent this month, open invoices) → spend chart (2/3) beside `ShipmentTracker` (1/3) → active shipment cards + Needs your attention → recent shipments table.
- **Admin dashboard:** header → 4 KPIs (orders this month, revenue this month, in transit, delivery problems) → revenue-per-week chart (2/3) + revenue-by-service gauge (1/3) → `ShipmentTracker` · Needs attention · Top routes → latest orders table (full width, with Customer and Service columns).

**KPI row on every tab (2026-11-29, client request):** every portal and admin tab opens with a `<StatGrid>` of four `StatCard`s directly under the page header, in the dashboard's 1 → 2 → 4 column grid. Rules: values are computed from the API records on that page (never typed in); a tab whose records load slowly streams the row inside `<Suspense fallback={<StatGridSkeleton />}>`; trends use `toStatTrend` (`src/lib/dashboard/stat-trend.ts`); long values (codes, names) go in `sub`, not in the big number. Labels live in `messages/*.json` under `TabStats`.

### 10.18 Dashboard charts and tracking panel

Built in `src/components/dashboard/` as server-rendered SVG + HTML (no chart library, no requests):

- **`SparkBars`:** decorative (`aria-hidden`); the card's number and trend carry the meaning.
- **`AreaChart`:** one series in `brand` (2px line + fading area), optional neutral dashed comparison series (`border-strong`, dash = secondary encoding). HTML axes (text never stretches), dashed recessive grid, hover crosshair + marker + tooltip per point, legend, and an **sr-only table** with every value. On phones every other x label is hidden, counting back from the newest.
- **`Gauge`:** 24 rounded ticks over 180°, coloured by share (`brand` / `ink`); the total sits in the centre and a legend lists every value and percentage as text.
- Palette validated with the dataviz validator (brand vs ink: CVD ΔE 40, contrast ≥ 3:1 in both themes). Charts never use status colours for series.
- **`ShipmentTracker`:** route map (`EuropeMap` with one route), tracking number linking to the detail page, status badge, from/to block and a vertical step timeline (done = orange check, current = orange or `error` dot with a short pulse, 3 × 1.6s so it stops within 5s, WCAG 2.2.2). Only the booking date is shown until the tracking API gives per-step times.

### 10.19 How it works (home `#how-it-works`)

`ProcessSection` (`src/components/home/process-section.tsx`), 2026-11-29 (client: "remove the video, make it 4 step graphic elements in orange and black"). Replaces the scroll-driven journey, the photo film and the Remotion video, which were all removed.

- A contained **dark panel** (`bg-dark`, `rounded-panel`) with a soft orange glow and a faded dot matrix. Eyebrow (onDark), `text-h1` white headline, intro in white/75, and the orange "Get your price" button (`BookingCta`: jumps to the booking card and focuses its first field) top right.
- **Four step cards** (`bg-dark-raised`, `border-dark-border`): a graphic area on near-black (#141414) with a small dark-UI picture of that step in the product (price card with route + weight + example price, pickup-day picker, route line with the van and "In transit", "Delivered" check), then the step number in orange mono (`01`–`04`), title in white, text in white/70.
- **Orange chevron discs** link the cards on wide screens (lg, 4 columns); 2 columns on tablets, 1 on phones.
- Graphics are decorative: `aria-hidden` + `data-decorative` (excluded from axe as pure decoration); the step headings and text carry the content. No scroll effects; only the standard `reveal` entrance.

### 10.20 Closing CTA panel

`rounded-panel bg-dark` panel with the IMG-011 photo (doorstep handover, subject on the right) behind a strong left-to-right scrim (`from-black/90 via-black/60 to-black/10`), an orange glow top-right, headline + text left and actions right (stacked on phones). Briefly replaced by a container + route-pattern version on 2026-11-28; the client brought the photo back on 2026-11-29.

### 10.17 Feedback states: loading, success, error, warning, info, empty

Every page and every async action must design **all** of its states, not only the happy path. Components live in `src/components/feedback/`.

| State                        | Component                                                                                                                                     | When                                         | Rules                                                                                                                                                                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Page loading**             | `loading.tsx` with `<LoadingRegion>` + `<Skeleton>`, **only in route segments that fetch per-request data** (tracking results, portal, admin) | A route streams data                         | Never add `loading.tsx` to statically prerendered pages (marketing): it wraps the page in a Suspense boundary, so the content arrives after the footer and shifts the layout (CLS). Skeletons mirror the real layout (same heights, grid and ratios). Header and footer stay. |
| **Section / widget loading** | `<Suspense fallback={<LoadingRegion label=…><Skeleton …/></LoadingRegion>}>`                                                                  | Lists, tracking results, prices              | One `LoadingRegion` per region so screen readers hear "Loading…" once. Never a full-page spinner.                                                                                                                                                                             |
| **Action in progress**       | `<Button loading>`                                                                                                                            | Submitting forms, fetching a price on demand | Spinner + label stays; `aria-busy`; repeat clicks blocked; button keeps focus.                                                                                                                                                                                                |
| **Inline value updating**    | Keep the old value, dim it (`opacity-60`), show a small `<Spinner>`                                                                           | Live price while typing                      | Don't blank the value; announce the final value via `aria-live="polite"`.                                                                                                                                                                                                     |
| **Success**                  | `<Alert tone="success">` inline, or `toast({ tone: "success" })`                                                                              | Saved, sent, booked                          | Inline when the user stays on the page and needs details; toast for quick confirmations. Pages that complete a flow (booking confirmation) get a full success layout.                                                                                                         |
| **Error (blocking)**         | `<Alert tone="error">` with a retry/next-step action                                                                                          | Request failed, payment failed               | Says what happened and what to do next, in plain words. Never a raw error code alone. Focus moves to the alert after submit.                                                                                                                                                  |
| **Field errors**             | Field error text + error summary (Phase 3 form system)                                                                                        | Form validation                              | See §11.                                                                                                                                                                                                                                                                      |
| **Warning**                  | `<Alert tone="warning">`                                                                                                                      | Delays, limits, session about to expire      |                                                                                                                                                                                                                                                                               |
| **Info**                     | `<Alert tone="info">`                                                                                                                         | Neutral notes (customs required, demo data)  |                                                                                                                                                                                                                                                                               |
| **Empty**                    | `<EmptyState>`                                                                                                                                | No shipments, no results                     | Icon + title + one sentence + a next action ("Book a courier").                                                                                                                                                                                                               |
| **Not found / crash**        | `not-found.tsx`, `error.tsx`, `global-error.tsx`                                                                                              | Unknown URL, render error                    | Translated, with a way back. `global-error` is bilingual (de/en) because translations may be unavailable.                                                                                                                                                                     |
| **Offline**                  | `<Alert tone="warning">` with `Feedback.offline`                                                                                              | `fetch` fails with no connection             | Keep entered data; offer retry.                                                                                                                                                                                                                                               |

**Toasts:** never for errors the user must act on; success/info auto-dismiss after 6s (paused on hover/focus), errors/warnings stay until closed; max 3; bottom-center on mobile, bottom-right on desktop; announced politely.

**Copy:** all feedback text lives in `messages/*.json` (`Feedback.*` for shared strings).

---

### 10.21 Customer account showcase

Home, after coverage (`PortalSection`): benefits left (Title Case headings, tint icon circles), a **real screenshot** of our portal right (`public/images/portal/*.png`, captured from the running app with demo data at 2× in light mode, demo banner hidden), inside a browser frame on a Stone tile with `pattern-arrows`, plus one real KPI card floating over the frame (md+). The caption says it is a screenshot with demo data. Re-capture whenever the portal design changes.

### 10.22 Feature visuals instead of icons

Feature cards show what the product does, not a generic icon: `<FeatureVisual name="invoicing|einvoice|team|vat|guest|prices|tracking" />` (`src/components/marketing/feature-visuals.tsx`). Small live-coded UI previews built from the tokens (follow dark mode, stay sharp), on a Stone tile with a faded dot matrix, `aria-hidden` (the card text carries the meaning). No prices, numbers or business facts inside; sample tracking numbers only. Used on Business ("Built for Business Customers") and Home ("Why us").

## 11. Forms and data entry

- Every field has a visible `<label>` above it (`text-sm font-semibold text-ink`). Placeholders are examples, never labels.
- Input: `min-h-12 rounded-card-sm border border-border-strong bg-surface px-4 text-body`, focus = 3px `--color-focus` outline. Inside the booking card, `bg-surface-muted` is allowed.
- Help text below the field in `text-sm text-muted`, linked with `aria-describedby`.
- Errors: below the field, `text-error` + `AlertCircle` icon + a sentence that says how to fix it ("Enter a postcode with 5 digits, e.g. 10115"). The field gets `aria-invalid="true"` and `border-error`. On submit, focus moves to an error summary at the top listing every error as a link.
- Validate on blur and on submit, not on every keystroke.
- Correct `type`, `inputMode` and `autoComplete` on every field (`postal-code`, `email`, `tel`, `address-line1` …). Allow paste everywhere, including passwords.
- Don't ask twice (WCAG 3.3.7): "Billing address = sender address" pre-ticked; saved addresses for logged-in users.
- Address fields adapt per country (postcode format and order).
- Checkboxes and radios: 24px visual size with a 44px tap area. Required consent checkboxes are never pre-ticked.
- Documents (labels, invoices, exports): always `DocumentActions` = secondary "Download …" button + ghost eye-icon Preview link (new tab, screen-reader text says so). Download-only (no preview) for CSV and XML. Links point to `/api/documents/…` via `documentHref()`, never a hard-coded path.
- Payment details (card / SEPA): the provider's embedded form sits in a bordered box directly below the method cards, with a lock icon and title. The demo version carries a "Demo" pill and a test-card hint.
- Choice cards (`ChoiceCards`: pickup windows, payment methods, service levels) always show a radio marker on the left (empty ring / orange dot). Selected = marker filled + orange border + `bg-tint`; never rely on the border colour alone, it reads like an error.
- When a checkbox hides fields (billing "same as sender", business customer), clear those fields' errors from the form and the error summary.
- Mobile: one column; primary action full width and reachable without hunting (sticky bottom action bar in the booking flow, with `padding-bottom: env(safe-area-inset-bottom)`).

---

**Placeholders (client, 2026-11-29):** every text field has a placeholder that shows an example of the expected input (`messages/*.json` → `Placeholders`, localised examples: names, streets, postcodes per locale; postcode fields use the country's example when the country is known). The placeholder never replaces the visible label or the hint, and it is not used for instructions that must stay visible.

**Dropdowns:** every native `<select>` uses `selectClass`, which includes the `select-chevron` utility (CSS in `globals.css`, light and dark variants). Never style a select without it: a dropdown without a chevron reads as a text field.

## 12. Page blueprints

Every page is built from the same skeleton:

```
<Header />                      sticky, site-header view transition name
<main id="main-content">        set by the (site) layout
  <ViewTransition page-fade>
    Hero or page header         one <h1>
    Section(s)                  eyebrow → headline (A or B) → content, alternating surface / tint / dark
    CTA band                    "Get a price" → booking widget or /book
  </ViewTransition>
</main>
<Footer />                      dark
```

| Page type                                          | Header area                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Motion level                              |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Home                                               | Hero with booking card, statement headline                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Full: parallax, reveals, map routes       |
| Marketing (services, business, about, route pages) | Page hero: eyebrow + `text-h1` + intro + image with parallax                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Full                                      |
| Content (FAQ, guides, blog, legal)                 | Simple header: breadcrumb + `text-h1` + intro, `Container size="prose"`. Legal pages, blog index, blog posts and FAQ: `DarkPageHeader` (optional `<Breadcrumb tone="onDark">` above the title) (`bg-dark` → `dark-raised` gradient, two soft `glow-brand` blobs, `onDark` eyebrow; on legal pages the draft notice is a translucent pill with an orange dot), then `content` container with a sticky sidebar (≥1024px: links to every legal page with the current one marked, then this page's contents) beside a `max-w-prose` text column; below 1024px the legal links become wrapping pills and both stack above the text | Reveals on images only; legal pages: none |
| Booking flow                                       | Minimal header (logo + help + language), progress indicator (Step 1 of 3)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Step slides + feedback only               |
| Tracking                                           | Search card + timeline                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Feedback + timeline only                  |
| Auth (log in, register, reset…)                    | Split screen: sticky brand panel left (≥1024px), form column right                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Page transitions + feedback only          |
| Portal / admin                                     | App shell: sidebar (≥1024px) or bottom/top nav (mobile)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Feedback + page transitions only          |
| 404 / 500                                          | Centered, `prose` container, illustration (IMG request), CTA home                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Single reveal                             |

**Page hero (`<PageHero>`, 2026-11-29):** the header must never leave a short text column next to a tall picture or a bare white field.

- **With media** (`imageId` photo or `art` container): text 7 columns, media 5 columns; photo 4:3 (16:9 on tablets); trust points (no account, VAT included, secure payment) under the text by default (`trust={false}` turns them off). Service pages also get "Get a price" (jumps to the price form) and "Track a parcel".
- **Text only:** renders `DarkPageHeader`: a dark `rounded-panel` (`bg-dark` → `dark-raised` gradient, soft `glow-brand` top right, `pattern-arrows-dark` fading in from the right, hidden below `md`). The same panel heads the legal pages, blog index and posts, and FAQ, so every text-only header on the site looks the same.
- Both sit on `pattern-dots` fading out from the top. Bottom padding is small (`pb-6 → lg:pb-10`) because the next section brings its own spacing. No fold mark next to `pattern-arrows` (two arrow motifs clash).

**Auth split layout** (`src/app/[locale]/(auth)/layout.tsx`, client design reference 2026-11-28):

- Left (≥1024px only): `AuthAside`, a `rounded-panel` card inset 12px, sticky at full viewport height. Background `.auth-panel` = soft light glow → `brand` → `dark` gradient with an inline-SVG film grain (no image request). Always dark in both themes, like the footer. Wordmark, a large statement (`text-h1`, not a heading element: the form's `h1` is the page heading), intro, and a 3-step `<ol>`; the current step is a white card with `aria-current="step"`.
- Right: language + theme switchers top right (logo too below 1024px), the form centered at `max-w-md` with a centered `h1` + intro, legal links centered at the bottom.
- Below 1024px the panel is hidden; the form column fills the screen.

Section rhythm on long pages: surface → surface → tint → surface → dark → surface → footer (dark). Never two `tint` or two `dark` sections in a row.

---

## 13. Content and voice

- **Clear, confident, specific.** Short sentences. Verbs first on buttons.
- **Honest:** no superlatives (best, fastest, cheapest, No. 1), no invented numbers, no fake urgency, no green claims. Every factual claim is in `docs/CLAIMS_REGISTER.md` first.
- **Europe, not global.**
- **Title Case for headings and titles in English** (client, 2026-11-29): page and section headings, card titles, KPI labels, meta titles, e.g. "Courier Across Europe, Priced in Seconds". Short words (a, an, the, and, or, of, in, to, for, with, from, by, at, on, per, vs) stay lowercase unless first or last. Body text, buttons, labels, hints and errors stay sentence case. Other locales keep their own convention (German nouns are capitalised anyway; FR/ES/IT/NL/PL use sentence case). Pattern A headlines stay uppercase through CSS.
- All text in `messages/*.json`; plan for 30% longer translations.
- Placeholders for anything unknown: `[TBD: …]`, `[CLIENT: …]`, `[STAT – TBD]`.

---

## 14. Accessibility checklist

WCAG 2.2 AA, a legal duty under the BFSG.

- [ ] Contrast pairs only from §3.3; the orange rule (§3.2) followed
- [ ] Visible focus on every interactive element, never covered by the sticky header
- [ ] Everything works with the keyboard, in a logical order; Escape closes overlays
- [ ] Targets ≥ 24px (primary ≥ 44px)
- [ ] One `<h1>`, logical headings, landmarks, skip link works
- [ ] Carousels and the map have button controls (no drag- or swipe-only)
- [ ] Reduced motion: no parallax, reveals or slides; looping animations have a pause button
- [ ] Forms: labels, help text, inline errors with fixes, error summary, no redundant entry, paste allowed
- [ ] Images: translated alt text; decorative `alt=""`; no text in images
- [ ] Works at 320px, at 400% zoom, and with increased text spacing
- [ ] Status never conveyed by color alone
- [ ] `lang` attribute matches the page language

---

## 15. Pre-merge checklist for every page

- [ ] Built only from tokens and existing components (or new ones added to this file)
- [ ] Headlines use pattern A or B; body text ≥ 16px
- [ ] Checked at 320, 375, 768, 1024, 1440, 1920 and 2560px, portrait and landscape; no horizontal scroll
- [ ] Motion follows §9: native CSS first, reduced motion respected, motion budget kept
- [ ] Images via `next/image` with `sizes` and fixed ratio, or `<PlaceholderImage>` + an entry in `IMAGE_REQUESTS.md`
- [ ] All text translated in every enabled locale (`npm run check:i18n`)
- [ ] No third-party requests (Network tab is empty of other domains)
- [ ] Claims in `CLAIMS_REGISTER.md`; unknowns in `OPEN_QUESTIONS.md`
- [ ] `npm run check` passes; Lighthouse mobile ≥ 90 in every category
