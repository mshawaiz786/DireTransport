# Gemini image prompts

Ready-to-paste prompts for every image in `docs/IMAGE_REQUESTS.md`. Sizes and crop notes match how the components render the images today (checked 2026-11-28). The IDs match the `<PlaceholderImage id="…">` in the code, so a delivered file replaces its placeholder 1:1.

## How to use this

1. **Generate the style anchor first (IMG-000).** Then attach it as a reference image to every later prompt and add: _"Match the lighting, color grading and lens look of the attached reference image."_ This makes the set look like one photo shoot.
2. **For images with the courier (IMG-001, 003, 008),** also attach your best courier result (character reference, see below) so the same uniform appears in each one.
3. **Set the aspect ratio** in the Gemini UI or API (`aspect_ratio`) and keep it in the prompt as well. Use the highest resolution Gemini offers (2K/4K). If a result is smaller than the "Final size", upscale it before delivery.
4. **Never ask Gemini for the logo or any text.** The Dire Transport logo and the orange livery stripe are composited afterwards in Photoshop/Figma. Leave the surfaces they go on clean and evenly lit.
5. **Reject and regenerate** if a result shows a readable face, readable text, a manufacturer badge, a real-looking number plate, another company's logo, or more than one van.
6. **Keep the AI metadata** (SynthID / C2PA). Do not strip it (PROJECT_BRIEF §13.4, EU AI Act Art. 50).
7. Deliver as PNG named `IMG-00X-<file-name>.png` and set the entry's status in `IMAGE_REQUESTS.md` to _delivered_.

> **Check Open Question 1 first.** IMG-001, IMG-005 and IMG-008 show a Dire Transport van. If the business resells carriers (DHL, DPD …) and has no vehicles of its own, a branded van would be a misleading claim. Use the **"no-van" variant** given under each of those three entries instead.

## Shared blocks

**Style block**: already built into every prompt below. Shown here for reference:

> Photorealistic editorial photograph, natural daylight or early golden hour, slightly desaturated colors with warm highlights, realistic Western/Central European setting, 35–50mm lens look, shallow-to-medium depth of field, soft natural shadows, clean and uncluttered, calm and trustworthy mood. The only strong color accent is a warm orange (#F05A28) appearing on parcel tape, a safety detail or a jacket trim; everything else is neutral (white, grey, charcoal, natural wood, muted greens).

**Avoid block**: add it to the end of every prompt:

> Avoid: any visible text, letters, numbers or signage; logos or brand marks of any kind; manufacturer badges on vehicles; readable number plates (plates blank or out of frame); recognisable faces (people seen from behind, from the side with face turned away, or cropped at the shoulders); more than one delivery vehicle; warehouses, depots or rows of vehicles; airplanes, ships, globes; cartoon or 3D-render look; oversaturated colors.

**Courier character** (same person and outfit in every image with a person):

> a courier in a charcoal-grey work softshell jacket with thin orange (#F05A28) piping on the shoulders and cuffs, dark navy work trousers, black work shoes, a plain charcoal cap; no logo or text on the clothing, a clean blank chest panel on the jacket

---

## IMG-000 — Style anchor (internal only, not on the site)

- **Generate at:** 3:2
- **Purpose:** sets lighting, grade and lens for the whole set; attach to every other prompt.

```
Photorealistic editorial photograph of a quiet residential street in a Central European city in the early morning, low warm sun, pastel facades, a few street trees, light cobblestones, a single sealed cardboard parcel with orange (#F05A28) tape resting on a stone doorstep in the foreground. Slightly desaturated colors with warm highlights, 50mm lens look, medium depth of field, soft natural shadows, calm and trustworthy mood.
Avoid: any visible text, letters, numbers or signage; logos; people; vehicles; cartoon or 3D-render look; oversaturated colors.
```

---

## IMG-001 — Home hero banner

- **File:** `hero-home` · **Where:** Home → wide rounded banner under the booking card (parallax, image loads first)
- **Rendered crops:** 4:5 on phones, 16:9 on tablets, 21:9 on desktop, all cropped from the center
- **Generate at:** 21:9 · **Final size:** 3200×1372 (min. 2400 wide)
- **Composition:** keep the van and the courier **inside the middle third** so the 4:5 phone crop still shows them. **Bottom-left** gets the white caption over a dark gradient and **bottom-right** gets the example tracking card (320px), so keep both lower corners calm and low in detail.
- **Composite afterwards:** logo on the van's side panel (perspective-matched), thin orange livery stripe
- **Alt (EN):** Dire Transport courier van on a European city street · **Alt (DE):** Dire-Transport-Kurierfahrzeug in einer europäischen Innenstadt

```
Ultra-wide photorealistic editorial photograph, 21:9. A single clean, modern, unbranded white panel van parked at the curb of a calm Central European city street in soft early-morning golden light. The van is shown in three-quarter side view with a large, evenly lit, completely blank side panel. Next to the open side door, a courier wearing a charcoal-grey work softshell jacket with thin orange (#F05A28) piping on the shoulders and cuffs, dark navy trousers and a plain charcoal cap, seen from behind and slightly to the side with the face turned away, carries a medium cardboard parcel sealed with orange tape toward a building doorway. Pastel facades, a few street trees, light cobblestones, soft long shadows. The van and the courier sit in the center third of the frame. The left and right lower corners are calm: plain street surface and soft out-of-focus background. Slightly desaturated colors with warm highlights, 40mm lens look, medium depth of field, calm and trustworthy mood.
Avoid: any visible text, letters, numbers or signage; logos or brand marks of any kind; manufacturer badges on the van; readable number plates (plate blank or hidden by angle); recognisable faces; more than one vehicle; cartoon or 3D-render look; oversaturated colors.
```

**No-van variant (if there is no own fleet):**

```
Ultra-wide photorealistic editorial photograph, 21:9. A calm Central European residential street in soft early-morning golden light. In the center third, hands of a person (cropped at the shoulders, face not visible) hand a medium cardboard parcel sealed with orange (#F05A28) tape to another pair of hands at an open wooden front door. Pastel facades, a street tree, light cobblestones, soft long shadows. The left and right lower corners are calm and low in detail. Slightly desaturated colors with warm highlights, 40mm lens look, medium depth of field.
Avoid: any visible text, numbers or signage; logos; vehicles; recognisable faces; cartoon or 3D-render look.
```

---

## IMG-002 — Branded parcel (Home → About us)

- **File:** `about-object` · **Where:** Home → About us, large image tile on a soft peach background (#FFF4EF)
- **Rendered crop:** 16:10 on all screens; four white "feature pills" sit along the **bottom 30%** over a light dark gradient
- **Generate at:** 16:10 (or 16:9 and crop) · **Final size:** 2400×1500
- **Composition:** the box sits in the center or upper center, with about 12% padding around it. Keep the lower third plain.
- **Composite afterwards:** Dire Transport logo printed on the large front face of the box
- **Alt (EN):** Dire Transport parcel ready for pickup · **Alt (DE):** Dire-Transport-Paket bereit zur Abholung

```
Photorealistic studio product photograph, 16:10. A single sturdy brown corrugated cardboard shipping box, three-quarter view, slightly rotated, sealed with a band of orange (#F05A28) packing tape across the top and down one side. A smaller plain kraft envelope leans against its side. The box's large front face is flat, clean and evenly lit, ready for a logo to be added later. It sits on a seamless soft warm-peach background (#FFF4EF) with a soft natural contact shadow. Soft diffused window-style key light from the left, gentle warm highlights, slightly desaturated. The box sits in the center to upper center of the frame with generous empty space around it; the lower third is plain background.
Avoid: any text, letters, numbers, barcodes, shipping labels or logos; other objects; harsh reflections; cartoon or 3D-render look.
```

---

## Service images (IMG-003 to IMG-007)

- **Where:** Home → Services carousel (framed white cards), the matching `/services/[slug]` page hero, and the Business page hero for IMG-007
- **Rendered crop:** 4:3 everywhere (cards and page heroes). There is no text on top of these images, and they zoom in slightly on hover.
- **Generate at:** 4:3 · **Final size:** 1600×1200
- **Composition:** subject centered with a little breathing room on every side (hover zoom is 3%, parallax about 12%)
- **Decorative:** yes on cards (`alt=""`). On service page heroes they reuse the page's image alt from messages.

### IMG-003 — Parcels (`service-parcels`)

```
Photorealistic editorial photograph, 4:3. Close view at a European apartment building entrance: a courier's hands (charcoal-grey softshell sleeve with thin orange #F05A28 piping at the cuff, person cropped at the chest, no face) hand a medium cardboard parcel sealed with orange tape to a resident's hands at an open front door. Natural morning daylight, warm highlights, slightly desaturated colors, 50mm lens look, shallow depth of field with a softly blurred hallway background. Subject centered with some space around it.
Avoid: any visible text, numbers, labels, barcodes or logos; recognisable faces; cartoon or 3D-render look; oversaturated colors.
```

### IMG-004 — Documents (`service-documents`)

```
Photorealistic editorial photograph, 4:3. A clean, bright office desk by a large window: a hand slides a plain padded kraft document envelope into a charcoal-grey courier document bag with a thin orange (#F05A28) zip pull. A closed laptop, a plant and a coffee cup are softly out of focus in the background. Natural window daylight, warm highlights, slightly desaturated colors, 50mm lens look, shallow depth of field. Subject centered.
Avoid: any visible text, writing, numbers, labels or logos on the envelope, bag or desk items; readable screens; faces; cartoon or 3D-render look.
```

### IMG-005 — Express (`service-express`)

- **Composite afterwards:** logo and livery stripe on the van side

```
Photorealistic editorial photograph, 4:3. A single clean, unbranded white panel van driving along a calm, wide Central European city boulevard at dusk, seen in side view and panned so the van is sharp while the background street lights and buildings show gentle horizontal motion blur, conveying speed safely and smoothly. The van's side panel is blank and evenly lit. Warm dusk sky, slightly desaturated colors with warm highlights, 50mm lens look. The van is centered with space ahead of it.
Avoid: any visible text, numbers or signage; logos; manufacturer badges; readable number plates; other vehicles in focus; dangerous driving; recognisable driver face; cartoon or 3D-render look.
```

**No-van variant:**

```
Photorealistic editorial photograph, 4:3. A cardboard parcel sealed with orange (#F05A28) tape being carried briskly through a calm European city street at dusk by a person cropped at the torso (no face), with gentle motion blur of warm street lights in the background, conveying speed. Slightly desaturated colors with warm highlights, 50mm lens look. Subject centered.
Avoid: any visible text, numbers or signage; logos; vehicles in focus; faces; cartoon or 3D-render look.
```

### IMG-006 — Pallets (`service-pallets`)

```
Photorealistic editorial photograph, 4:3. A single wooden Euro pallet stacked neatly with brown cardboard boxes and wrapped in clear stretch film, standing on a grey manual hand pallet truck at the open roller door of a small, tidy business loading entrance. One strip of orange (#F05A28) tape on the top box. Daylight from outside, soft shadows, slightly desaturated colors with warm highlights, 40mm lens look, medium depth of field. Pallet centered.
Avoid: any visible text, numbers, labels, barcodes or logos; large warehouse interiors, racking or forklifts; multiple pallets or vehicles; people's faces; cartoon or 3D-render look.
```

### IMG-007 — Business shipping (`service-business`)

```
Photorealistic editorial photograph, 4:3. A bright small-business workspace (a small online shop studio): a wooden table with four or five neatly packed cardboard parcels of different sizes sealed with orange (#F05A28) tape, ready for pickup, a tape dispenser, a laptop open at an angle so the screen is not readable, shelves with neutral products softly blurred behind. Natural window daylight, warm highlights, slightly desaturated colors, 40mm lens look, medium depth of field. Parcels centered.
Avoid: any visible text, labels, barcodes, numbers or logos; readable screen content; faces; large warehouse; cartoon or 3D-render look.
```

---

## IMG-008 — Why us panel background

- **File:** `why-us` · **Where:** Home → "Why us", **full background** of a large dark rounded panel (parallax)
- **Rendered crop:** fills the panel. It is roughly 16:9 or wider on desktop and tall (about 3:4) on phones. On desktop a strong dark gradient covers the **left half** (headline and button), with white benefit cards on the right. On phones the whole image sits under a 75% black overlay.
- **Generate at:** 16:9 · **Final size:** 2800×1575
- **Composition:** put the subject on the **right half**, centered vertically (the phone crop takes the middle). Keep the left half dim and simple, with an extra ~15% top and bottom for parallax.
- **Composite afterwards:** logo on the van's open side door, orange details on the jacket if needed
- **Decorative:** yes (`alt=""`, the section headline carries the meaning)

```
Photorealistic editorial photograph, 16:9. In the right half of the frame, a courier wearing a charcoal-grey work softshell jacket with thin orange (#F05A28) piping, dark navy trousers and a plain charcoal cap, seen from a slight low angle from behind with the face turned away, calmly loads cardboard parcels sealed with orange tape onto neat shelves inside the open sliding side door of a single unbranded white van. The open door panel is blank and evenly lit. The left half of the frame is a calm, darker, softly out-of-focus street and building wall in shadow. Late-afternoon golden light from the right, warm highlights, slightly desaturated colors, 35mm lens look, medium depth of field, organised and calm mood.
Avoid: any visible text, letters, numbers or signage; logos; manufacturer badges; readable number plates; recognisable faces; more than one vehicle; depot or warehouse; cartoon or 3D-render look.
```

**No-van variant:**

```
Photorealistic editorial photograph, 16:9. In the right half of the frame, hands (person cropped at the shoulders, no face) carefully pack and seal a cardboard box with orange (#F05A28) tape on a wooden workbench, with a neat stack of sealed parcels beside it. The left half is a calm, dark, softly out-of-focus wall in shadow. Warm side light from the right, slightly desaturated colors, 35mm lens look.
Avoid: any visible text, labels, numbers or logos; faces; vehicles; warehouse; cartoon or 3D-render look.
```

---

## IMG-009 — App phone mockup (only when the app switch is on)

- **File:** `app-mockup` · **Where:** Home → App section (hidden until App Store / Google Play URLs exist, Open Question 12)
- **Rendered crop:** 4:5, max ~450px wide
- **Generate at:** 4:5 · **Final size:** 1600×2000
- **Composition:** phone centered, screen facing almost straight at the camera so a real app screenshot can be placed on it later
- **Composite afterwards:** the real app screenshot on the screen

```
Photorealistic studio product photograph, 4:5. A modern generic smartphone with thin bezels and no visible brand, standing at a slight angle (about 10 degrees) with its screen facing the camera. The screen is a plain, evenly lit solid off-white rectangle with no content, ready for a screenshot to be placed later. Seamless soft warm-peach background (#FFF4EF), soft contact shadow, gentle diffused light. A single cardboard parcel corner with orange (#F05A28) tape is softly out of focus in the lower background. Phone centered.
Avoid: any text, icons, user interface, notch logos or brand marks; hands; reflections that hide the screen; cartoon or 3D-render look.
```

---

## IMG-010 — Blog cover (generic)

- **Where:** Blog list cards and article header (one generic cover for the mock posts in `src/lib/api/blog.ts`)
- **Rendered crop:** 16:10 · **Generate at:** 16:10 (or 16:9 and crop) · **Final size:** 1600×1000
- **Decorative:** yes

```
Photorealistic editorial overhead flat-lay photograph, 16:10. On a light natural oak table: an open empty cardboard box, a roll of orange (#F05A28) packing tape, a small stack of folded kraft paper, a roll of bubble wrap, a pair of scissors and a small kitchen scale, arranged neatly with even spacing. Soft natural window daylight from the top left, soft shadows, slightly desaturated colors with warm highlights. Calm, helpful mood.
Avoid: any text, numbers on the scale display, labels, barcodes or logos; hands or faces; cluttered arrangement; cartoon or 3D-render look.
```

---

## IMG-011 — Closing CTA background

- **File:** `cta-background` · **Where:** Home → closing "Ready to send?" panel, full background behind a dark left-to-right gradient
- **Rendered crop:** fills a wide panel (about 21:9 on desktop, closer to 4:3 on phones). The headline sits on the **left**, and an orange glow sits in the top-right corner.
- **Generate at:** 21:9 · **Final size:** 2800×1200
- **Composition:** depth and subject on the **right 45%**, left side dark and plain
- **Decorative:** yes (`alt=""`)

```
Ultra-wide photorealistic editorial photograph, 21:9. Calm close view of the clean cargo floor inside a van's open rear doors, seen from outside: a few cardboard parcels of different sizes sealed with orange (#F05A28) tape, neatly secured with a grey strap, in the right part of the frame, with warm evening light falling in from the right and creating depth. The left half of the frame is a dark, plain, softly out-of-focus van door interior in shadow. Slightly desaturated colors with warm highlights, 35mm lens look, shallow depth of field, calm mood.
Avoid: any visible text, labels, barcodes, numbers or logos; people; depot or warehouse; multiple vehicles; cartoon or 3D-render look.
```

---

## IMG-012 — Social share background (Open Graph) · new

- **File:** `og-default` · **Where:** link previews (WhatsApp, LinkedIn, Facebook, X). The page title and logo are added in code per language, so the image itself has no text.
- **Generate at:** 16:9, then crop to **1200×630** (deliver 2400×1260 as well)
- **Composition:** the left 55% is plain and dark-to-neutral for the overlaid title. The subject goes on the right.
- **Status:** not wired yet (no `opengraph-image` route exists). Needed before launch (PROJECT_BRIEF §10 SEO).

```
Photorealistic editorial photograph, 16:9. On the right side of the frame, a single sealed cardboard parcel with orange (#F05A28) tape rests on a stone doorstep of a pastel Central European building in warm early-morning light, shallow depth of field. The left 55% of the frame is a calm, plain, softly blurred warm-grey wall with no detail. Slightly desaturated colors with warm highlights, 50mm lens look.
Avoid: any visible text, letters, numbers, labels or logos; people; vehicles; cartoon or 3D-render look.
```

---

## IMG-013 — 404 "page not found" image · new

- **File:** `not-found` · **Where:** 404 page (PAGES.md §3), next to the "Page not found" heading
- **Generate at:** 4:3 · **Final size:** 1600×1200
- **Composition:** small subject centered, with lots of empty space around it
- **Decorative:** yes (the heading explains the page)
- **Status:** the 404 layout does not have an image slot yet; add `<PlaceholderImage id="IMG-013">` when it is built.

```
Photorealistic editorial photograph, 4:3. A single small cardboard parcel sealed with orange (#F05A28) tape sitting alone in the middle of a quiet, empty cobblestone crossroads in a Central European old town at dawn, soft mist, gentle warm light, a slightly wistful but friendly "lost parcel" mood. Lots of empty space around the parcel. Slightly desaturated colors with warm highlights, 35mm lens look, medium depth of field.
Avoid: any visible text, street signs, numbers, labels or logos; people; vehicles; cartoon or 3D-render look.
```

---

## Not generated with Gemini

| ID      | Asset                                     | Source                                                                               |
| ------- | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| IMG-900 | App Store / Google Play badges            | Official badges from Apple and Google, one per locale                                |
| IMG-901 | Favicon, apple-touch-icon, manifest icons | Exported from the client's SVG logo (Open Question 11)                               |
| —       | Europe route map                          | Built in code as SVG (PROJECT_BRIEF §13.3)                                           |
| —       | Generic UI icons                          | Lucide (already in the project)                                                      |
| —       | Email header graphics                     | Transactional emails are backend work; request them when the backend team needs them |
