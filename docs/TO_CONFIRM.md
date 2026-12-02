# To confirm before launch

Every piece of content the dev team filled in as a **draft** (client instruction, 2026-11-29: "fill every content, keep a record of what we need to confirm"). The site is complete and readable; nothing below is verified yet. Go through this list once, confirm or correct each line, then tick it.

Where the text lives: `messages/*.json` (all 7 languages) unless a file is named. Change the English text first, then the other languages.

## 1. Company identity (still placeholders, must be supplied)

These stay as visible `[CLIENT: …]` slots on purpose: invented names, addresses or phone numbers would point visitors to real strangers. They appear in the footer, contact page, imprint, privacy policy, terms and cancellation policy.

| Item                                       | Where                                                       | Status |
| ------------------------------------------ | ----------------------------------------------------------- | ------ |
| Legal company name                         | `src/config/site.ts` → `company.legalName`; legal texts     | ☐      |
| Company address                            | `src/config/site.ts` → `company.address`; legal texts       | ☐      |
| Phone number                               | `src/config/site.ts` → `company.phone`; imprint             | ☐      |
| Contact email                              | `src/config/site.ts` → `company.email`; imprint, withdrawal | ☐      |
| Privacy contact email                      | `Privacy.sections.controller.text`                          | ☐      |
| VAT ID                                     | `src/config/site.ts` → `company.vatId`; imprint             | ☐      |
| Register court and number                  | `LegalNotice.sections.register.text`                        | ☐      |
| Managing director                          | `LegalNotice.sections.register.text`                        | ☐      |
| Person responsible for content (§ 18 MStV) | `LegalNotice.sections.responsible.text`                     | ☐      |
| Master logo files (SVG)                    | Open Question 11                                            | ☐      |

## 2. Business facts drafted by the dev team (confirm or change)

| Draft on the site                                                                                                                   | Where                                                                     | Status |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------ |
| **Countries:** all 27 EU countries at launch                                                                                        | Home coverage + FAQ, FAQ page, destinations list (`src/lib/api/quote.ts`) | ☐      |
| **Delivery times:** DE 1–2 working days; EU standard 2–5, express 1–3; estimates, not guarantees                                    | Services limits, FAQ times, destination pages                             | ☐      |
| **Pickup:** weekdays only, no public holidays, book by 12:00 for same-day pickup                                                    | Booking details step hint                                                 | ☐      |
| **Limits:** parcels up to 31.5 kg and 120 × 60 × 60 cm; pallets up to 1,000 kg                                                      | Services page                                                             | ☐      |
| **Insurance:** €500 included per shipment; extra cover up to €2,500 from €4.90                                                      | Booking details hint, FAQ, Insurance page, Terms (liability)              | ☐      |
| **Insurance exclusions:** prohibited/restricted items without approval, poor packing, cash/precious metals, indirect losses, delays | Insurance page                                                            | ☐      |
| **Claims process:** contact support quickly, keep packaging, photos (no deadline stated)                                            | Insurance page                                                            | ☐      |
| **Payment methods:** card, PayPal, Apple Pay, Google Pay, SEPA direct debit; business: monthly invoice                              | Booking payment step, FAQ                                                 | ☐      |
| **Support hours:** Monday–Friday 8:00–18:00 CET                                                                                     | Contact page                                                              | ☐      |
| **Changes/cancellation:** free until the day before pickup; not after pickup                                                        | FAQ, admin cancel dialog                                                  | ☐      |
| **Surcharges:** express, remote areas/islands, extra insurance, Saturday delivery, oversize                                         | Pricing page (amounts in admin pricing are demo values)                   | ☐      |
| **Label:** customer prints the label from the confirmation email; label and invoice attached to that email                          | Booking confirmation, account shipment detail                             | ☐      |
| **Prices:** all prices are from the demo pricing engine ("starting prices" / "example price" notices)                               | Price tables, booking widget, booking summary                             | ☐      |
| **VAT:** 19% German VAT; reverse charge for EU business customers with a valid VAT ID                                               | Admin pricing note; needs tax adviser                                     | ☐      |
| **Promo codes:** percentage or fixed discount, validity, usage limit                                                                | Admin pricing                                                             | ☐      |
| **Two-step verification:** recovery codes for a lost device; passkey sign-in                                                        | Login / verify screens (backend must offer both)                          | ☐      |
| **Business account:** company details, VAT ID, team invites, invoice email                                                          | Account → Business                                                        | ☐      |
| **Service list:** parcels, documents, express, pallets, business shipping                                                           | Navigation, services (Open Question 19)                                   | ☐      |

## 3. Copy written by the dev team (approve or rewrite)

| Copy                                                                                                     | Where                                         | Status |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------ |
| Site description (search results)                                                                        | `Metadata.description`                        | ☐      |
| Company intro and About story (no founding year, size or numbers)                                        | Home about section, About page                | ☐      |
| Prohibited and restricted items lists, customs note                                                      | Prohibited items page                         | ☐      |
| Delivery-problem advice                                                                                  | Tracking result                               | ☐      |
| Customer account benefits + portal screenshots (demo data)                                               | Home "Customer account" section               | ☐      |
| Feature previews (sample tracking numbers, "DE123456789", sample roles)                                  | Business page, Home "Why us"                  | ☐      |
| Blog article "How to Pack a Parcel for Shipping Across Europe" (**English only**, shown in every locale) | `src/lib/api/blog.ts` until the CMS is chosen | ☐      |
| Accessibility statement: status, known contrast limitation, feedback via contact form, MLBF as authority | Accessibility page                            | ☐      |
| Title Case for English headings                                                                          | All English headings                          | ☐      |
| Payment methods copy (consent note, security note, expiry hints, "save for future bookings")             | Portal payment methods, checkout              | ☐      |

## 4. Legal texts (drafts, lawyer must review and approve)

Short drafts based on standard German e-commerce practice. A banner on each legal page says they are drafts (`Legal.lawyerNotice`); remove it after approval.

| Text                                                                                                                     | Status |
| ------------------------------------------------------------------------------------------------------------------------ | ------ |
| Imprint (provider, contact, register, VAT, responsible person, dispute resolution (§ 36 VSBG), image credits)            | ☐      |
| Privacy policy (controller, data, booking, account, contact, cookies/storage, processors, retention, rights, complaints) | ☐      |
| Terms (scope, contract, prices and re-weighing, pickup, liability €500 / insured value, law and jurisdiction)            | ☐      |
| Cancellation policy (14-day right, refund, early start, model form)                                                      | ☐      |
| Checkout: withdrawal notice and early-start consent wording                                                              | ☐      |
| Image credits: say whether AI-generated images need to be disclosed                                                      | ☐      |
| Cookie banner wording and which optional cookies exist (none today)                                                      | ☐      |

## 5. Translations

All new copy (sections 2–4) was translated by the dev team into DE, FR, ES, IT, NL and PL. A native speaker should review each language, legal texts first (German is the binding version). Placeholder examples (names, streets, postcodes) are localised per language.

## 6. Design and technical items

| Item                                                                                                                                 | Status |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| Flags are hand-drawn SVGs; coats of arms simplified (ES, PT, HR, SI, SK, CY, MT). Approve, or allow the `country-flag-icons` package | ☐      |
| Demo notices (account, admin, tracking, reports) disappear when the backend is connected                                             | ☐      |
| Demo payment methods and the demo "provider form" box disappear when the provider is integrated (Open Question 25)                   | ☐      |
| Branded van photos depend on Open Question 1                                                                                         | ☐      |
| Move `public/placeholders/ASSETS` (54 MB of originals) out of `public/`                                                              | ☐      |
| Production build + full test suite (run with the dev server stopped)                                                                 | ☐      |
