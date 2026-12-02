# Image requests

Every image or custom graphic the site needs (PROJECT_BRIEF §13). The team generates these with Gemini and composites the real logo afterwards. **The build agent never generates images with our logo, brand icons, branded vehicles or uniforms.**

**Copy-paste Gemini prompts for every entry: [`GEMINI_PROMPTS.md`](GEMINI_PROMPTS.md).** Sizes below were re-checked against the components on 2026-11-28.

Until an image arrives, use `<PlaceholderImage id="IMG-00X" ratio="…" alt="…" />` from `src/components/ui/placeholder-image.tsx` at the exact final aspect ratio.

Rules for all images: one consistent style; logos added afterwards; varied age, gender and ethnicity; **no real faces, no real number plates, no text in images**; nothing that suggests a fleet, depots or staff the business doesn't have (see Open Question 1); deliver as high-resolution PNG (we convert to AVIF/WebP).

## Entry template

```md
### IMG-000 — Title

- **File name:**
- **Where used:**
- **Sizes needed:**
- **Safe area:**
- **Scene / prompt:**
- **Brand elements to composite afterwards:**
- **Must avoid:**
- **Alt text (EN):**
- **Alt text (DE):**
- **Decorative?** yes / no
- **Status:** requested / delivered / integrated
```

## Requests

### IMG-001 — Homepage hero

- **File name:** hero-home (deliver as high-resolution PNG; we convert)
- **Where used:** Home → wide rounded banner below the booking card (parallax, priority/LCP)
- **Sizes needed:** one 21:9 master, 3200×1372 (min. 2400 wide); cropped from center to 16:9 (tablet) and 4:5 (phone)
- **Safe area:** Van + courier in the **middle third** (survives the 4:5 crop). Bottom-left = caption on a dark gradient, bottom-right = example tracking card: keep both lower corners calm.
- **Scene / prompt:** A clean, modern white courier van parked at the curb of a calm European city street in the morning; a courier (seen from behind or side, face not visible) carrying a medium cardboard parcel toward a doorway. Cobblestones or light asphalt, a few trees, soft shadows. Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** Dire Transport logo on the van side panel (perspective-matched); thin orange #F05A28 livery stripe
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):** Dire Transport courier van on a European city street
- **Alt text (DE):** Dire-Transport-Kurierfahrzeug in einer europäischen Innenstadt
- **Decorative?** no
- **Status:** integrated (Gemini, 2026-11-28; logo drawn by Gemini, check against the official logo)

### IMG-002 — Branded object (About section)

- **File name:** about-object (deliver as high-resolution PNG; we convert)
- **Where used:** Home → About us, large tile on the tint background (#FFF4EF) with feature pills along the bottom
- **Sizes needed:** 2400×1500 (16:10), on a seamless #FFF4EF background (no transparency needed)
- **Safe area:** Box centered/upper center with ~12% padding; bottom 30% plain (pills + gradient sit there).
- **Scene / prompt:** A single sturdy cardboard shipping box, slightly rotated three-quarter view, sealed with orange tape, sitting on an invisible surface with a soft contact shadow, studio lighting, isolated (cut-out). Optionally a smaller envelope leaning against it. Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** Dire Transport logo printed on the box side; orange tape
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):** Dire Transport parcel ready for pickup
- **Alt text (DE):** Dire-Transport-Paket bereit zur Abholung
- **Decorative?** no
- **Status:** integrated (Gemini, 2026-11-28; logo drawn by Gemini, check against the official logo)

### IMG-003 — Service card: Parcels

- **File name:** service-parcels (deliver as high-resolution PNG; we convert)
- **Where used:** Home → Services carousel; Services pages
- **Sizes needed:** 1600×1200 (4:3): framed service card and service page hero
- **Safe area:** Subject centered with breathing room (3% hover zoom, parallax on page heroes). No text overlay.
- **Scene / prompt:** Close view of hands placing a medium parcel on a doorstep or handing it over at a front door, European apartment entrance. Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** Logo on parcel tape (optional)
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):**
- **Alt text (DE):**
- **Decorative?** yes (title is shown as text)
- **Status:** integrated (Gemini, 2026-11-28; logo drawn by Gemini, check against the official logo)

### IMG-004 — Service card: Documents

- **File name:** service-documents (deliver as high-resolution PNG; we convert)
- **Where used:** Home → Services carousel; Services pages
- **Sizes needed:** 1600×1200 (4:3): framed service card and service page hero
- **Safe area:** Subject centered with breathing room. No text overlay.
- **Scene / prompt:** A padded document envelope being placed into a courier bag on a clean office desk, natural window light. Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** Logo on envelope (optional)
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):**
- **Alt text (DE):**
- **Decorative?** yes
- **Status:** integrated (Gemini, 2026-11-28; logo drawn by Gemini, check against the official logo)

### IMG-005 — Service card: Express

- **File name:** service-express (deliver as high-resolution PNG; we convert)
- **Where used:** Home → Services carousel; Services pages
- **Sizes needed:** 1600×1200 (4:3): framed service card and service page hero
- **Safe area:** Subject centered with breathing room. No text overlay.
- **Scene / prompt:** A courier van driving through a city at dusk with gentle motion blur in the background, conveying speed without danger. Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** Logo on van side
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):**
- **Alt text (DE):**
- **Decorative?** yes
- **Status:** integrated (Gemini, 2026-11-28; logo drawn by Gemini, check against the official logo)

### IMG-006 — Service card: Pallets

- **File name:** service-pallets (deliver as high-resolution PNG; we convert)
- **Where used:** Home → Services carousel; Services pages
- **Sizes needed:** 1600×1200 (4:3): framed service card and service page hero
- **Safe area:** Subject centered with breathing room. No text overlay.
- **Scene / prompt:** A wrapped pallet of boxes on a hand pallet truck at a small loading door, daylight. Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** Logo on wrap label (optional)
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):**
- **Alt text (DE):**
- **Decorative?** yes
- **Status:** integrated (Gemini, 2026-11-28; logo drawn by Gemini, check against the official logo)

### IMG-007 — Service card: Business shipping

- **File name:** service-business (deliver as high-resolution PNG; we convert)
- **Where used:** Home → Services carousel; Business page
- **Sizes needed:** 1600×1200 (4:3): framed service card and service page hero
- **Safe area:** Subject centered with breathing room. No text overlay.
- **Scene / prompt:** A small business owner's workspace with several packed parcels ready for pickup, laptop open (screen not readable). Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** Logo on parcels (optional)
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):**
- **Alt text (DE):**
- **Decorative?** yes
- **Status:** integrated (Gemini, 2026-11-28; logo drawn by Gemini, check against the official logo)

### IMG-008 — Why us image

- **File name:** why-us (deliver as high-resolution PNG; we convert)
- **Where used:** Home → Why us, full background of the dark panel (parallax)
- **Sizes needed:** 2800×1575 (16:9); fills the panel, tall crop on phones
- **Safe area:** Subject in the **right half**, vertically centered; left half dark and plain (strong scrim + headline). Allow ~15% top/bottom for parallax.
- **Scene / prompt:** A courier loading parcels into the open side door of a van, seen from a slight low angle, face turned away, calm and organised. Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** Logo on van door; orange details on jacket
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):** Courier loading parcels into a van
- **Alt text (DE):** Kurier lädt Pakete in einen Transporter
- **Decorative?** no
- **Status:** integrated (Gemini, 2026-11-28; logo drawn by Gemini, check against the official logo)

### IMG-009 — App mockup (only when the app switch is on)

- **File name:** app-mockup (deliver as high-resolution PNG; we convert)
- **Where used:** Home → App section (hidden until store URLs exist)
- **Sizes needed:** 1600×2000 (4:5), transparent background
- **Safe area:** Phone centered.
- **Scene / prompt:** A modern smartphone at a slight angle showing a **neutral** shipment-tracking screen (placeholder UI, no real data), soft shadow. Consistent shoot style for all images: natural daylight or early golden hour, slightly desaturated with warm highlights, true-to-life European settings, 35–50mm lens look, shallow-to-medium depth of field. Brand orange (#F05A28) appears only through livery, parcel tape or safety details. No visible text, no real logos, no real number plates.
- **Brand elements to composite afterwards:** App screen replaced with real screenshots when the app exists
- **Must avoid:** real people's faces or likeness, real number plates (blank or fictional), any text in the image, other companies' logos, anything suggesting a large fleet, depot or staff the business doesn't have (Open Question 1)
- **Alt text (EN):** Dire Transport app on a phone
- **Alt text (DE):** Dire-Transport-App auf einem Smartphone
- **Decorative?** no
- **Status:** requested

### IMG-901 — Favicon and app icons

- **File name:** `src/app/icon.svg` (+ `apple-icon.png` 180×180, manifest icons 192/512)
- **Where used:** browser tab, bookmarks, home-screen icons
- **Source:** **from the client's SVG logo** (Open Question 11). `icon.svg` is now the dark favicon from Brand Book p.24, built from the symbol's construction; PNG sizes still to export from the master file.
- **Status:** brand-book version in use; replace with master files

### IMG-900 — Official app store badges

- **File name:** `public/badges/app-store-{locale}.svg`, `public/badges/google-play-{locale}.svg` (one per locale: de, en, fr, it, es, nl, pl)
- **Where used:** `AppStoreBadges` (hero, app section, confirmation, portal, footer). Only shown when the app switch is on and store URLs exist.
- **Source:** **not generated.** Download the official localized badges from Apple (App Store marketing guidelines) and Google (Google Play badge generator) and follow their usage rules.
- **Decorative?** no (alt text comes from `messages/*.json` → `AppBadges`)
- **Status:** needed before the app switch is turned on

## Delivered images (2026-11-28)

Originals from Gemini are in `public/placeholders/ASSETS/`. Web exports (JPEG q82, resized) are in `public/images/IMG-0XX.jpg` (new folder so old cached stock photos are never served); the ID → file map is in `src/components/ui/placeholder-image.tsx`. Only IMG-009 is still an Unsplash stock photo (https://unsplash.com/photos/ZOXwrpmYWrA).

| ID      | Source file (`Gemini_Generated_Image_…`) | Shows                                         |
| ------- | ---------------------------------------- | --------------------------------------------- |
| IMG-001 | `orjms4…`                                | Branded van, courier with parcel (hero)       |
| IMG-002 | `qyehjd…`                                | Branded box and envelope on peach             |
| IMG-003 | `w16zc1…` (replaced `ns2p4f…`, deleted)  | Parcel handover at a door, courier in profile |
| IMG-004 | `mybke0…`                                | Envelope into a branded document bag          |
| IMG-005 | `ktw3f4…`                                | Branded van driving at dusk                   |
| IMG-006 | `efe2g8…`                                | Wrapped pallet on a hand pallet truck         |
| IMG-007 | `pqpp9r…`                                | Small-business table with branded parcels     |
| IMG-008 | `xiqb8z…`                                | Courier sealing boxes, dark left side         |
| IMG-010 | `j2roga…`                                | Courier walking with a parcel                 |
| IMG-011 | `tr7f9b…`                                | Doorstep handover, courier on the right       |
| IMG-012 | `l44ve3…`                                | Courier loading a branded van (social share)  |
| IMG-013 | `eh9a4a…`                                | Lone parcel on a doorstep (404)               |

Not used: `k9a9lt…` and `hirxe5…` (unbranded versions), `2frams…` (garbled logo).

### IMG-010 — Blog cover (generic)

- **Where used:** Blog list and article header (mock posts in `src/lib/api/blog.ts`)
- **Sizes needed:** 1600×1000 (16:10)
- **Decorative?** yes
- **Status:** integrated (Gemini: courier walking with a parcel, center-cropped to 16:10)

### IMG-011 — Closing CTA background

- **File name:** cta-background (deliver as high-resolution PNG; we convert)
- **Where used:** Home → closing call to action ("Ready to send?"), behind a dark left-to-right scrim
- **Sizes needed:** 2800×1200 (21:9); text sits on the left 55%, so keep the subject on the right
- **Scene / prompt:** Calm logistics scene (loading bay or parcels on a van floor) with depth on the right side, same shoot style as the other images. Brand orange (#F05A28) only through tape or safety details. No visible text, no real logos, no real number plates.
- **Must avoid:** real faces, other companies' logos, anything suggesting a fleet or depot the business doesn't have (Open Question 1)
- **Decorative?** yes (alt="")
- **Status:** integrated (Gemini: doorstep handover)

### IMG-012 — Social share background (Open Graph)

- **File name:** og-default (deliver as high-resolution PNG; we convert)
- **Where used:** link previews for every page; title and logo are rendered in code per language
- **Sizes needed:** 1200×630 (also 2400×1260)
- **Safe area:** Left 55% plain for the overlaid title; subject on the right.
- **Scene / prompt:** see GEMINI_PROMPTS.md → IMG-012
- **Decorative?** n/a (social preview)
- **Status:** integrated as `public/og-default.jpg` (Gemini van-loading shot), set as the default in `src/app/[locale]/layout.tsx`

### IMG-013 — 404 image

- **File name:** not-found (deliver as high-resolution PNG; we convert)
- **Where used:** 404 page next to "Page not found" (PAGES.md §3)
- **Sizes needed:** 1600×1200 (4:3)
- **Safe area:** Small subject centered, lots of empty space.
- **Scene / prompt:** see GEMINI_PROMPTS.md → IMG-013
- **Decorative?** yes
- **Status:** integrated (Gemini lone parcel, shown at 3:2 on the 404 page)

## Branded containers (client assets, 2026-11-28)

Source: `dire-transport-containers/` (original JPG on white, transparent PNG, WebP). The site uses the transparent WebP copies in `public/images/brand/` through `<ContainerArt>` (DESIGN_GUIDELINES §8.5).

| Name             | File                                   | Used on            |
| ---------------- | -------------------------------------- | ------------------ |
| `hanging-orange` | `container-01-hanging-orange.webp`     | Home → About tile  |
| `ground-orange`  | `container-02-ground-orange.webp`      | not used yet       |
| `stack`          | `container-03-stack.webp`              | Services page hero |
| `open-doors`     | `container-04-open-doors.webp`         | Pricing page hero  |
| `hanging-black`  | `container-05-hanging-black-wide.webp` | About page hero    |

IMG-002 (box photo) is no longer shown on the home page (the file stays in `public/images/`). IMG-011 (doorstep handover) is back in the closing CTA (client, 2026-11-29).

## Portal screenshots (not generated, 2026-11-29)

`public/images/portal/portal-dashboard.png`, `portal-tracker.png`, `portal-invoice-kpi.png` are screenshots of our own customer portal (demo data, 2× light mode, demo banner hidden), used in the home "Customer account" section. Not branded image generation. Re-capture with the script noted in DESIGN_GUIDELINES §10.21 when the portal design or the real data changes.
