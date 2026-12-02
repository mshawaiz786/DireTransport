# Dire Transport — Pages and Sections

Every page on the platform and the sections it contains, in order from top to bottom.
Build each page from `docs/DESIGN_GUIDELINES.md` (section patterns are referenced as **§10.x**). Routes are listed in `src/config/routes.ts`.

**Tags**

| Tag         | Meaning                                                                         |
| ----------- | ------------------------------------------------------------------------------- |
| `[B2B]`     | Only if business customers are confirmed (Open Question 2)                      |
| `[APP]`     | Only when the admin app switch is on and store URLs exist. Never "coming soon". |
| `[REVIEWS]` | Only when a verified review provider is connected (off by default)              |
| `[STATS]`   | Only with system-computed numbers and the admin switch on (off by default)      |
| `[OQ n]`    | Content depends on Open Question n in `docs/OPEN_QUESTIONS.md`                  |
| `noindex`   | Excluded from search engines and the sitemap                                    |

All public pages exist in every language (`/de/…`, `/en/…`, …) with canonical, hreflang and Open Graph metadata.

---

## 0. Global elements (on every public page)

| Element              | Contents                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Skip link**        | "Skip to main content", first focusable element                                                                                                                                                                                                                                                                                                                                                               |
| **Header** (§10.4)   | Logo · Home · Services ▾ (one link per confirmed service) · Tracking · Business `[B2B]` · Support · About · phone pill `[OQ 10]` · language switcher (names, no flags) · Log in. Mobile: logo, Log in, menu button → full-screen menu.                                                                                                                                                                        |
| **Footer** (§10.13)  | Brand + short description + company address `[OQ 10]` · Services · Company (About, Business `[B2B]`, Blog, Contact) · Help (Tracking, FAQ, Packing guide, Prohibited items, Insurance) · Legal (Impressum, Privacy, Terms, Cancellation policy, Accessibility, Cookie settings) · app badges `[APP]` · payment method logos `[OQ 6]` · "Hosted in the EU" statement · language switcher · © year + legal name |
| **Smart app banner** | Mobile only `[APP]`                                                                                                                                                                                                                                                                                                                                                                                           |
| **Consent**          | None needed if the site uses no non-essential cookies (the goal). If an approved tool needs consent later, the banner has "Reject" exactly as easy as "Accept".                                                                                                                                                                                                                                               |

The booking flow uses a **minimal header** (logo, help link, language) and a **minimal footer** (legal links only). Portal and admin use an **app shell** instead.

---

## 1. Public website

### 1.1 Home — `/`

1. **Hero** (§10.5): statement headline (pattern A) · support paragraph · secondary CTA ("See prices") · hero image with parallax · **floating booking card** (§10.6) with tabs "Send a parcel" (default) and "Track" · app badges under the card `[APP]`. Mobile: headline → booking card → image.
2. **Trust row** (inside the hero, under the headline): "No account needed", "Prices include VAT", "Secure online payment" · payment method logos later `[OQ 6]`.
3. **Services** (§10.7): eyebrow "Services" · pattern B headline · service cards carousel, one per confirmed service `[OQ 4]` · link to Services overview.
4. **How it works: "A Parcel's Journey Across Europe"** (§10.19, anchor `#how-it-works`): dark panel with four step cards (price, pickup, tracking, delivered), each with a product graphic, and a "Get your price" button to the booking card.
5. **About / branded object** (§10.9): eyebrow "About us" · statement headline · paragraph · branded object image · feature ring with 4 true statements (`[STATS]` replaces them with real numbers later).
6. **Why us** (§10.8): eyebrow · pattern B headline + side paragraph · image + 2×2 benefit grid with "Learn more" links.
7. **Europe coverage** (§10.10 + §10.11): tint panel · eyebrow · headline · map of Europe with animated routes · list of served countries (accessible alternative) `[OQ 3]` · link to Destinations.
8. **App promotion** `[APP]`: phone mockup · headline · 3 app benefits · store badges · QR code (desktop).
9. **Testimonials** (§10.12) `[REVIEWS]`: dark section · review cards carousel · provider name and how reviews are verified.
10. **FAQ preview**: 5–6 most common questions (accordion) · link to FAQ.
11. **Final CTA band**: headline · "Get a price" button (scrolls to or opens the booking widget).

### 1.2 Services overview — `/services`

1. Page hero: eyebrow · `h1` · intro · image.
2. Service cards grid (all confirmed services) `[OQ 4]`.
3. Comparison table: service × weight limits, delivery speed, pickup, tracking, insurance `[OQ 4, 5, 7]`.
4. How it works (3 steps).
5. FAQ about services.
6. CTA band.

### 1.3 Service detail — `/services/[slug]`

One page per confirmed service (e.g. parcels, documents, express, pallets, business shipping) `[OQ 4]`.

1. Page hero: breadcrumb · eyebrow · `h1` · intro · image · CTA "Get a price for [service]".
2. Embedded quote widget, pre-set to this service.
3. What's included: limits (weight, size), delivery times with conditions, pickup options, tracking, insurance `[OQ 4, 7, 8]`.
4. Who it's for: 2–4 use cases.
5. Prices from: live "from" prices pulled from the pricing engine `[OQ 5]`.
6. Packing tips for this service + link to the Packing guide.
7. Service-specific FAQ.
8. Related services.
9. CTA band.

### 1.4 Pricing — `/pricing`

1. Page hero: `h1` · "Transparent prices, VAT included" intro.
2. Price calculator (the quote widget, full width).
3. Price table: weight brackets × zones/routes, live from the pricing engine `[OQ 5]`.
4. Surcharges explained (express, remote area, fuel, insurance, Saturday, oversize) `[OQ 5]`.
5. What's included in every price.
6. VAT note (consumer prices include VAT; business pricing `[B2B]`).
7. Pricing FAQ.
8. CTA band.

### 1.5 Tracking — `/tracking` (and results at `/tracking?numbers=…`)

1. Page header: `h1` · intro.
2. Tracking search card: one or several tracking numbers · Track button.
3. Results (one card per number): status badge · tracking timeline (§10.15) · estimated delivery · from/to · map `[OQ 1]` · delivery options (if supported) `[OQ 1]`.
4. Empty / error states: number not found, invalid format, with help text.
5. Help: "Where is my tracking number?" · link to Support.
6. App promotion (small) `[APP]`.

### 1.6 Destination country pages — `/destinations/[country]` (SEO)

Eurosender-style pages, e.g. "Paket nach Polen", generated for each enabled country `[OQ 3]`.

1. Page hero: breadcrumb · `h1` ("Send a parcel to Poland") · intro.
2. Quote widget pre-filled with the destination.
3. Prices to this country, live from the pricing engine.
4. Delivery times with conditions.
5. Customs notes (non-EU only) · prohibited/restricted items for this country.
6. Popular routes to this country (links to route pages).
7. Country-specific FAQ.
8. CTA band.

### 1.7 Route pages — `/routes/[from]-[to]` (SEO)

E.g. "Courier Germany → France". Only generated for enabled routes, each with genuinely unique content (no thin pages).

1. Page hero: breadcrumb · `h1` · intro.
2. Quote widget pre-filled with both countries.
3. Live prices by weight for this route.
4. Transit time and pickup information.
5. Customs and documents (if non-EU).
6. Route FAQ.
7. Related routes.
8. CTA band.

### 1.8 Destinations index — `/destinations`

1. Page header: `h1` · intro.
2. Europe map (§10.11).
3. Country list grouped by region, each linking to its country page.
4. CTA band.

### 1.9 Business customers — `/business` `[B2B]`

1. Page hero: statement headline · intro · CTA "Create a business account" / "Contact sales".
2. Benefits: monthly invoicing, e-invoices (ZUGFeRD / XRechnung), multiple users, saved addresses, VAT handling.
3. How business accounts work (steps).
4. E-invoicing explained (short).
5. Integrations / API `[OQ]` (only if offered).
6. Business FAQ.
7. Contact form for business enquiries.
8. CTA band.

### 1.10 Packing guide — `/packing-guide`

1. Page header.
2. Table of contents (sticky on desktop).
3. Sections: choosing a box · padding · sealing · labelling · fragile items · documents · pallets `[OQ 4]`.
4. Dimensions and weight: how to measure, volumetric weight `[OQ 5]`.
5. Related: Prohibited items, Insurance.
6. CTA band.

### 1.11 Prohibited items — `/prohibited-items`

1. Page header.
2. Prohibited items list (grouped, searchable).
3. Restricted items (allowed with conditions).
4. Country-specific restrictions (links to country pages).
5. Question form / contact link.

### 1.12 Insurance — `/insurance` `[OQ 7]`

1. Page header.
2. What's covered by default (limits stated).
3. Extra cover options and prices.
4. What's not covered.
5. How to make a claim (steps).
6. Insurance FAQ.

### 1.13 FAQ — `/faq`

1. Page header + search field.
2. Category tabs/links: Booking · Prices & payment · Pickup & delivery · Tracking · Customs · Insurance · Account · Business `[B2B]`.
3. Accordions per category (FAQPage structured data).
4. "Still need help?" → Contact.

### 1.14 Support / Contact — `/contact`

1. Page header.
2. Help options: track a shipment · FAQ · contact form.
3. Contact form: topic, tracking number (optional), message, email. Friendly Captcha if needed.
4. Contact details: phone, email, hours, address `[OQ 10]`.
5. Report a problem with a shipment (damage, loss, delay) → claim steps.

### 1.15 About — `/about`

1. Page hero: statement headline · intro.
2. Our story / mission `[OQ 10]` (client-supplied copy only).
3. How we work `[OQ 1]`.
4. Values / promises (true statements only).
5. Coverage map.
6. Company facts: legal name, location (no invented numbers).
7. CTA band.

### 1.16 Blog / guides — `/blog`

1. Page header.
2. Featured article.
3. Category filter.
4. Article grid (cards) + pagination.
5. Newsletter sign-up (unticked opt-in + double opt-in).

### 1.17 Blog article — `/blog/[slug]`

1. Breadcrumb · `h1` · meta (date, read time, category).
2. Cover image.
3. Article body (`prose` width) with table of contents for long articles.
4. Inline CTA ("Get a price").
5. Related articles.

### 1.18 Legal pages (every language, lawyer-approved text only)

| Page                         | Route                  | Sections                                                                                                                                                                                           |
| ---------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Impressum** (legal notice) | `/legal-notice`        | Company details · managing director · register · VAT ID · contact · responsible for content · dispute resolution notice · AI image notice (if the lawyer requires it)                              |
| **Privacy policy**           | `/privacy`             | Controller · data processed per purpose (booking, guest account creation, tracking, contact, newsletter) · legal bases · processors (all EU) · retention · rights · how to export/delete · contact |
| **Terms (AGB)**              | `/terms`               | Lawyer-supplied text, with a table of contents and a PDF download                                                                                                                                  |
| **Cancellation policy**      | `/cancellation-policy` | Widerrufsbelehrung · early start of service notice · **withdrawal form** (model form + online form)                                                                                                |
| **Accessibility statement**  | `/accessibility`       | Conformance status · known limitations · feedback contact · enforcement body                                                                                                                       |
| **Cookie settings**          | `/cookie-settings`     | Which cookies are used and why (ideally only essential) · settings controls if any consent tool is added                                                                                           |

Legal pages: simple header, `prose` container, "last updated" date, no motion.

### 1.19 System pages

| Page                                                          | Sections                                                                                                                                |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **404**                                                       | `h1` "Page not found" · short text · search or popular links (Tracking, Get a price, FAQ) · Home button · illustration (IMAGE_REQUESTS) |
| **500 / error**                                               | `h1` · short text · Try again · Contact support                                                                                         |
| **Newsletter confirmation** — `/newsletter/confirm` `noindex` | Confirmed / expired link states                                                                                                         |
| **Unsubscribe** — `/newsletter/unsubscribe` `noindex`         | Confirmation message                                                                                                                    |

---

## 2. Booking flow — `noindex`

Goal: homepage → paid booking in **3 screens or fewer**. Shared elements: minimal header, progress indicator ("Step 2 of 3"), order summary (sidebar on desktop, collapsible bar on mobile), sticky bottom action bar on mobile.

### 2.1 Step 1 — Quote — `/book`

Reached directly from the homepage widget (pre-filled), or opened fresh.

0. Delivery: within a country (default) or to another country.
1. From: country + postcode/city (within a country: one country for both ends).
2. To: country + postcode/city.
3. Weight category chips (from admin) + "Enter exact weight and dimensions" option.
4. Service level: standard / express `[OQ 4]`.
5. Live price with breakdown.
6. Continue.

### 2.2 Step 2 — Details — `/book/details`

1. Sender address (autocomplete; saved addresses for logged-in users).
2. Recipient address.
3. Pickup date and time slot `[OQ 8]`.
4. Shipment contents description · declared value · extra insurance `[OQ 7]`.
5. Customs fields (non-EU destinations only).
6. Contact: email (required) · phone.
7. "Booking as a business" toggle `[B2B]` → company name · VAT ID (live VIES check) · PO/reference · Leitweg-ID.
8. Billing address = sender address (pre-ticked).
9. Continue.

### 2.3 Step 3 — Review and pay — `/book/payment`

1. Order summary: route, parcel, pickup, addresses (each with "Edit").
2. Final price incl. VAT with every surcharge listed.
3. Account notice: "We'll create an account so you can track and download invoices." Signed in instead: "Booking with your account" (signed-in email).
4. Optional newsletter opt-in (unticked).
5. Terms and privacy links · cancellation notice · consent to early start of service (lawyer wording).
6. Signed in: saved payment methods first, default preselected; expired cards hidden (count shown) · link "Manage payment methods".
7. Express payment (Apple Pay, Google Pay, PayPal) → other methods (card, SEPA …) `[OQ 6]`. Signed in + new card/SEPA: "Save this payment method for future bookings" (unticked).
8. Order button with "costs money" wording ("Zahlungspflichtig bestellen").

### 2.4 Confirmation — `/book/confirmation`

1. Success message + tracking number (copy button).
2. Next steps: label (download/print, if the customer prints it) · pickup date and time.
3. Invoice download.
4. "Set your password / open your account" prompt (guests).
5. App download prompt `[APP]`.
6. Book another shipment.

States across the flow: loading price, price unavailable for a route, payment failed, session expired.

---

## 3. Authentication — `noindex`

| Page                        | Route                | Sections                                                                                                         |
| --------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Log in**                  | `/login`             | Email + password · "Email me a sign-in link" (magic link) · passkey sign-in · forgot password · link to register |
| **Magic link sent**         | `/login/check-email` | "Check your inbox" · resend · use a different email                                                              |
| **Register**                | `/register`          | Email · password · name · business account toggle `[B2B]` · marketing opt-in (unticked) · terms/privacy          |
| **Set password**            | `/set-password`      | From the guest-booking email: new password · or continue with magic links only                                   |
| **Forgot / reset password** | `/reset-password`    | Request form → "check your email" → new password form                                                            |
| **Two-factor**              | `/login/verify`      | Code entry (optional 2FA)                                                                                        |

All auth pages: centered card, `prose` width, paste allowed, no puzzles.

---

## 4. Customer portal — `/account/…` `noindex`

App shell: sidebar on desktop (Dashboard, Shipments, Invoices, Addresses, Profile, Business `[B2B]`), bottom or top nav on mobile, "Book new courier" button always visible.

| Page                 | Route                      | Sections                                                                                                                                                                                                                                              |
| -------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dashboard**        | `/account`                 | Greeting · "Book new courier" CTA · active shipments with live status · recent shipments · unpaid/new invoices · app promotion `[APP]`                                                                                                                |
| **Shipments**        | `/account/shipments`       | Search · filters (status, date, route) · shipment list (table → cards on mobile) · "Book again" per row · pagination · empty state                                                                                                                    |
| **Shipment detail**  | `/account/shipments/[id]`  | Status + tracking timeline · map `[OQ 1]` · addresses · contents and value · label download · invoice · change delivery options (if supported) · "Book again" · report a problem                                                                      |
| **Invoices**         | `/account/invoices`        | Filters · invoice list · download PDF · download XML (ZUGFeRD/XRechnung) `[B2B]` · monthly invoices `[B2B]`                                                                                                                                           |
| **Payment methods**  | `/account/payment-methods` | KPI row · saved cards / SEPA / PayPal (type, last 4, expiry, holder) · default, expiring-soon and expired badges · add (provider's embedded form `[OQ 6]`) · set default · remove (confirm; default passes to the next usable method) · security note |
| **Address book**     | `/account/addresses`       | Saved senders and recipients · add/edit/delete · set default                                                                                                                                                                                          |
| **Profile**          | `/account/profile`         | Contact data · language · communication preferences · password · passkeys · two-factor                                                                                                                                                                |
| **Privacy & data**   | `/account/privacy`         | Download my data · delete my account (with explanation of records kept for legal retention)                                                                                                                                                           |
| **Business** `[B2B]` | `/account/business`        | Company data · VAT ID · users and invitations · accounts email for invoices · monthly invoicing settings                                                                                                                                              |

---

## 5. Admin panel — `/admin/…` `noindex`

App shell with role-based navigation (Owner, Admin, Operations, Support, Finance). Every action is written to the audit log.

| Page                | Route                   | Sections                                                                                                                                                                                    |
| ------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dashboard**       | `/admin`                | Today's bookings · revenue · shipments by status · issues needing attention · top routes                                                                                                    |
| **Orders**          | `/admin/orders`         | Search · filters · table · bulk actions · export                                                                                                                                            |
| **Order detail**    | `/admin/orders/[id]`    | Status (manual update) · timeline · customer · addresses · price breakdown · payment · invoice · notes · edit/cancel/refund                                                                 |
| **Customers**       | `/admin/customers`      | Search · table · filters (private / business)                                                                                                                                               |
| **Customer detail** | `/admin/customers/[id]` | Profile · orders · invoices · support notes · block · GDPR export/delete                                                                                                                    |
| **Pricing**         | `/admin/pricing`        | Tabs: Zones / routes · Weight brackets · Service levels · Surcharges · VAT rules · Promo codes · Price history · 30-day lowest price (crossed-out prices) · preview of the live price table |
| **Invoices**        | `/admin/invoices`       | Invoice list · credit notes · cancellations (Storno) · e-invoice delivery log · exports (DATEV, lexoffice, sevDesk)                                                                         |
| **Content**         | `/admin/content`        | Pages · FAQ · blog · service pages · route/country pages · translations · SEO metadata per page and language                                                                                |
| **Settings**        | `/admin/settings`       | Company data · app switch + store URLs · email templates · holidays and pickup slots · countries and routes enabled · review provider switch · stats switches                               |
| **Users & roles**   | `/admin/users`          | Staff accounts · roles and permissions · invitations                                                                                                                                        |
| **Reports**         | `/admin/reports`        | Revenue · bookings · top routes · conversion · date range and export                                                                                                                        |
| **Audit log**       | `/admin/audit-log`      | Searchable log of every admin action (who, what, when, before/after)                                                                                                                        |

---

## 6. Summary

| Area           | Pages                                                                                                                                                                                                                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public website | Home · Services · Service detail (×n) · Pricing · Tracking · Destinations · Country pages (×n) · Route pages (×n) · Business `[B2B]` · Packing guide · Prohibited items · Insurance · FAQ · Contact · About · Blog · Article (×n) · 6 legal pages · 404 · 500 · Newsletter confirm/unsubscribe |
| Booking        | Quote · Details · Review & pay · Confirmation                                                                                                                                                                                                                                                  |
| Authentication | Log in · Check email · Register · Set password · Reset password · Two-factor                                                                                                                                                                                                                   |
| Portal         | Dashboard · Shipments · Shipment detail · Invoices · Payment methods · Addresses · Profile · Privacy & data · Business `[B2B]`                                                                                                                                                                 |
| Admin          | Dashboard · Orders · Order detail · Customers · Customer detail · Pricing · Invoices · Content · Settings · Users & roles · Reports · Audit log                                                                                                                                                |

**Suggested build order** (PROJECT_BRIEF §18): global header/footer → Home → Booking flow → Tracking → Auth → Portal → Admin → Services/Pricing/content pages → SEO country and route pages → Legal pages → 404/500.
