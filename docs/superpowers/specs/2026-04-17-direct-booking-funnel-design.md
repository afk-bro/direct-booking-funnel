# Direct Booking Funnel — Design Spec

**Date:** 2026-04-17
**Status:** Draft, pending user review
**Supersedes:** `direct-booking-funnel-prd.md` (PRD retained for product context; this spec is the implementation source of truth)

---

## 0. Summary

A multi-property, bilingual (EN/RU) static marketing site for TMH House, deployed on Vercel, that drives users from Google Business Profile listings into WhatsApp (primary) or Messenger (secondary) conversations with the owner. No backend, no database, no booking engine in V1.

**Key decisions:**
- Multi-property-ready from day one, single shared domain (`tmhhouse.com`), path-routed per locale and property slug
- Bilingual EN/RU from launch, path-based locale (`/[locale]/[slug]`), build fails on missing translations
- Analytics: Plausible + outbound CTA event tracking + UTM on all Google Business Profile links
- Owner reports bookings manually via email/message to the developer
- Auto-reply: client-side pre-fill in `wa.me` links + WhatsApp Business greeting configured on the owner's device
- Content authored as TypeScript files per property; photos committed to `/public/properties/<slug>/`
- One shared WhatsApp number with per-property override support

---

## 1. Architecture & Routes

**Stack:** Next.js 15 (App Router) + TypeScript + Tailwind + `next-intl` + Plausible, deployed on Vercel. All `[locale] × [slug]` pages are statically prerendered at build time via `generateStaticParams`; middleware handles one-time locale negotiation at the root. **No application backend in V1:** no database, no auth, no sessions, no write APIs, no booking engine.

**Routing:**
```
tmhhouse.com/                → middleware redirects to /{negotiated-locale}
tmhhouse.com/en              → brand landing (lists all properties)
tmhhouse.com/ru              → brand landing, Russian
tmhhouse.com/en/[slug]       → property page
tmhhouse.com/ru/[slug]       → property page
```

**Notes:**
- `[locale]` ∈ `{en, ru}`. Unsupported locale prefixes return 404 rather than falling back silently, so locale-prefixed URLs remain canonical and unambiguous. The root path `/` is the only locale-negotiated entry point.
- After the root redirect, the URL is authoritative (no client-side locale state).
- Language switching is path-based (`/en/x` ↔ `/ru/x`), preserving deep links and SEO.
- `/` is non-canonical; canonical URLs are locale-prefixed. Each page emits `<link rel="alternate" hreflang="…">` for `en`, `ru`, and `x-default`.
- `app/[locale]/layout.tsx` calls `setRequestLocale(locale)` before any translation API access. `generateStaticParams` is defined only on the leaf (`[slug]/page.tsx`) and on the brand landing (`[locale]/page.tsx`); the layout does not redeclare it.
- Deployed as Vercel-hosted prerendered routes (not `output: 'export'`), so middleware and `next/image` optimization work normally.

---

## 2. Data Model & Content Structure

One TypeScript file per property under `src/content/properties/`, re-exported from `index.ts` for build-time iteration (static params, sitemap, brand landing).

### 2.1 Types

```ts
// src/content/properties/types.ts
import { site } from '../site';

export type Locale = typeof site.supportedLocales[number];
export type Localized<T> = Record<Locale, T>;

export type Money = {
  amount: number;          // whole units (VND has no practical subunit; USD/EUR treated as whole for display)
  currency: 'VND' | 'USD' | 'EUR' | 'THB' | 'RUB';
  per: 'night' | 'stay';
};

export type PropertyImage = {
  src: string;             // path under /public/properties/<slug>/
  alt: Localized<string>;  // descriptive, per locale
};

export type Room = {
  id: string;                       // stable, slug-safe
  name: Localized<string>;
  price: Money;
  features: Localized<string[]>;
  images: PropertyImage[];
};

export type Property = {
  slug: string;
  name: Localized<string>;
  tagline: Localized<string>;
  description: Localized<string>;
  location: {
    address: Localized<string>;
    city: Localized<string>;
    country: Localized<string>;
    coords: { lat: number; lng: number };
    googleMapsUrl: string;
  };
  contact: {
    whatsappNumber?: string;        // E.164 ("+84...") — if absent, global fallback used
    messengerPageId?: string;
  };
  amenities: Localized<string[]>;
  rooms: Room[];
  images: PropertyImage[];
  trustSignals: {
    googleReviewsUrl?: string;
    testimonials?: Array<{ quote: Localized<string>; author: string }>;
  };
};
```

Adding a new locale (e.g., `'vi'`) to `site.supportedLocales` propagates as a compile error wherever a `Localized<T>` is constructed. No silent under-translation.

### 2.2 Global config

```ts
// src/content/site.ts
export const site = {
  brand: 'TMH House',
  defaultWhatsappNumber: '+84XXXXXXXXX',
  defaultCurrency: 'VND',
  domain: 'tmhhouse.com',
  supportedLocales: ['en', 'ru'],
  defaultLocale: 'en',
} as const;
```

### 2.3 Money formatting

```ts
// src/lib/money.ts
export function formatMoney(money: Money, locale: Locale): string;
// en → "1,200,000 VND"
// ru → "1 200 000 VND"  (non-breaking space grouping)
```

`Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 })` with thin wrapper. The `/night` / `/stay` suffix is translated via `next-intl` and composed at the call site.

---

## 3. Components & Page Structure

### 3.1 Shared layout — `app/[locale]/layout.tsx`

- Calls `setRequestLocale(locale)` as the **first statement** in the component body (before any `getTranslations` or hook access).
- Renders `<Header>` (brand, language toggle) and `<Footer>` (contact fallback, legal).
- Defines shared metadata defaults and analytics bootstrap; page-level metadata is extended per route.
- Mobile-first, Tailwind, `font-sans`.

### 3.2 Brand landing — `app/[locale]/page.tsx`

- `<BrandHero>` — tagline + primary CTA (WhatsApp fallback number or scroll anchor).
- `<PropertyList>` — card per property, linking to `/[locale]/[slug]`.
- `<FooterContact>`.

### 3.3 Property page — `app/[locale]/[slug]/page.tsx`

Seven content sections, top-to-bottom, mobile-first:

1. **`<Hero>`** — cover image, name, tagline, primary WhatsApp CTA (above the fold).
2. **`<Gallery>`** — grid of property images; tap-to-expand lightweight viewer. Accessible, no heavy carousel dependency.
3. **`<Rooms>`** — section container; maps over `property.rooms` and renders a `<RoomCard>` per room (image, name, `formatMoney` price, features, per-room CTA with pre-fill including room name).
4. **`<Amenities>`** — icon + label grid.
5. **`<Location>`** — static map thumbnail, address, "Open in Google Maps" link to the GBP.
6. **`<TrustSignals>`** — Google Reviews link-out + testimonials. Skipped entirely if nothing is set.
7. **`<CtaRepeat>`** — full-width WA CTA band for scrolled users.

### 3.4 Persistent mobile behavior

`<StickyMobileCta>` renders as a viewport-level mobile CTA layer:
- Hidden while the primary hero CTA is visible.
- Implemented as a small client component using `IntersectionObserver`.
- Not part of the content flow.

### 3.5 Components directory

```
src/components/
  layout/Header.tsx
  layout/Footer.tsx
  layout/LanguageToggle.tsx
  property/Hero.tsx
  property/Gallery.tsx
  property/Rooms.tsx
  property/RoomCard.tsx
  property/Amenities.tsx
  property/Location.tsx
  property/TrustSignals.tsx
  property/CtaRepeat.tsx
  cta/WhatsappCta.tsx          // single source of truth for CTA URL + tracking
  cta/MessengerCta.tsx
  cta/StickyMobileCta.tsx
  ui/ImageViewer.tsx
  ui/Icon.tsx
```

---

## 4. CTA + Tracking Layer

### 4.1 URL generation — `src/lib/cta.ts`

```ts
type E164Number = string;  // stored as "+84912345678"

export function normalizeWhatsappNumber(number: E164Number): string;
// strips "+" and any non-digits for wa.me path
// "+84 912 345 678" → "84912345678"

export function buildWhatsappUrl(opts: {
  number: E164Number;        // normalized internally
  message: string;
}): string;
// → https://wa.me/84912345678?text=<encoded>

export function buildMessengerUrl(pageId: string): string;
export function resolveWhatsappNumber(property: Property): E164Number;
// per-property override → site.defaultWhatsappNumber; throws if neither set
```

### 4.2 Pre-fill templates

Three kinds: `brand`, `property`, `room`. Live in `messages/{locale}.json` under `prefill.*` with ICU placeholders. Message body is user-visible before send — reads like a human would type, not marketing copy. **Templates must stay short**; long pre-fills are awkward in the WhatsApp composer and users will edit or abandon them.

### 4.3 `<WhatsappCta>` resilience

- Renders a real `<a href target="_blank" rel="noopener noreferrer">`.
- `onClick` calls `window.plausible?.('CTA Click', { props: {...} })` best-effort:
  - If `window.plausible` is missing, the click still works.
  - No `preventDefault`, no awaited promise, no retry logic.
- Navigation is owned by the browser; analytics is additive.

### 4.4 Analytics event — single schema

```ts
plausible('CTA Click', {
  props: {
    channel: 'whatsapp' | 'messenger',
    property: slug,
    context: 'hero' | 'room' | 'repeat' | 'sticky' | 'brand',
    locale: 'en' | 'ru',
    room: roomId,      // optional
  }
});
```

One event, channel-discriminated. Channels compared side-by-side in one dashboard.

### 4.5 UTM attribution

Landing-page pageviews carry the UTM source/medium/campaign from Google Business Profile links. CTA events can then be analyzed in Plausible alongside those attributed visits. No UTM is pushed into the WA message body.

### 4.6 Channel hierarchy

WhatsApp is the primary channel; Messenger is additive and must never replace the WhatsApp CTA. Messenger CTA renders only when `property.contact.messengerPageId` is set, always alongside (never instead of) WhatsApp.

### 4.7 Deliberately out of scope (V1)

- No server-side click-redirect endpoint (static site, Plausible custom events sufficient).
- No A/B testing, no cookie banner (Plausible is cookieless; GDPR posture re-checked before launch if EU traffic materializes).
- No per-click message variation beyond the three `kind`s.

---

## 5. i18n & Locale Routing

### 5.1 Message file layout

```
messages/
  en.json
  ru.json
```

Namespaced by feature area:
```json
{
  "nav":      { "menu", "switchLanguage" },
  "brand":    { "tagline", "listAllCta" },
  "hero":     { "bookCta", "scrollHint" },
  "rooms":    { "perNight", "perStay", "fromLabel" },
  "amenities":{ "sectionTitle" },
  "location": { "openInMaps", "addressLabel" },
  "trust":    { "googleReviews", "readMore" },
  "cta":      { "messageOnWhatsapp", "messageOnMessenger" },
  "prefill":  { "brand", "property", "room" },
  "footer":   { "contact", "legal" }
}
```

Boundary: `messages/` = UI chrome. Property-specific copy (names, descriptions, amenities) lives in `Localized<T>` fields on `Property` — not here.

### 5.2 Static rendering with `next-intl`

- `generateStaticParams` lives **only** on `app/[locale]/[slug]/page.tsx` (returning all `{locale, slug}` pairs) and `app/[locale]/page.tsx` (returning locales for brand landings). `app/[locale]/layout.tsx` does not redeclare it.
- `setRequestLocale(locale)` must be the **first call** in the layout/page component body, before any `getTranslations()` or hook usage. Violations may silently opt routes into dynamic rendering.
- A short README at `src/content/README.md` captures this as the project's one i18n rule.

### 5.3 Language toggle

Plain `<Link>` that swaps the locale segment of the current path. Always targets the same property in the other locale (no fallback to brand landing). Because builds fail on missing localized content (5.7), the toggle can safely assume parity between locales and does not require runtime fallback logic.

### 5.4 `hreflang` & canonical

Every page emits, via `generateMetadata`:

```html
<link rel="canonical"  href="https://tmhhouse.com/<locale>/<slug>" />
<link rel="alternate"  hreflang="en"        href="https://tmhhouse.com/en/<slug>" />
<link rel="alternate"  hreflang="ru"        href="https://tmhhouse.com/ru/<slug>" />
<link rel="alternate"  hreflang="x-default" href="https://tmhhouse.com/en/<slug>" />
```

- `x-default` points to `/en` as the defaultLocale and primary marketing language.
- Canonical is the **current locale's** URL — `/ru/...` pages self-canonicalize to `/ru/...`.
- `next-intl` middleware's automatic alternate injection is disabled; emission is owned by `generateMetadata` to avoid duplicates.

### 5.5 Per-locale metadata

Each page exports `generateMetadata({ params })` that returns locale-specific `title`, `description`, `openGraph`, `twitter`, pulling content from `Property.name[locale]` / `description[locale]` and chrome from `messages/{locale}.json`.

### 5.6 Never translated

- **Slugs** — identical in every locale. Keeps URL-based analytics and GBP backlinks stable.
- **Phone numbers** — same E.164 everywhere.
- **Photo paths** — same asset across locales.
- **Currency code** — `VND` is universal; only number grouping varies.

### 5.7 Missing translations

> Missing translation keys or localized content fail the build. No runtime fallback is permitted.

---

## 6. SEO & Google Maps Linkage

### 6.1 Attribution seam

The Maps → site transition is the attribution boundary. We control:
- **Off-site:** GBP website URL with UTM params, NAP consistency.
- **On-site:** canonical URLs, structured data, sitemap, metadata.

GBP ranking mechanics (reviews, photos, category, posts) are owner ops, documented in `docs/owner-setup.md`.

### 6.2 GBP website URL convention

```
https://tmhhouse.com/en/<slug>?utm_source=google_maps&utm_medium=gbp&utm_campaign=<slug>
```

- `utm_source=google_maps` — distinguishes from organic Google search.
- `utm_medium=gbp` — reserved across all properties.
- `utm_campaign=<slug>` — per-property in Plausible's Campaign dimension.
- English URL is the entry point; after landing, URL is authoritative.

One-line copy-paste per property in `docs/owner-setup.md`.

### 6.3 Structured data (JSON-LD)

Each property page emits structured data using the most specific truthful accommodation type available (e.g. `LodgingBusiness`, `Hotel`, or another appropriate subtype), with the GBP category kept aligned where possible. The GBP category does not override on-page schema if it would make the structured data less accurate.

- **Every locale's page** emits its own JSON-LD. `url` matches that locale's canonical (`/en/<slug>` on EN, `/ru/<slug>` on RU).
- Underlying property entity (address, coords, phone, sameAs) is identical; only locale-rendered fields (`name`, `description`) and `url` differ.
- Generated from the `Property` object by `src/lib/seo/jsonLd.ts`.

**Future:** `Property` can later gain `checkinTime`, `checkoutTime`, and lodging-specific `amenityFeature` entries as schema.org's lodging vocabulary supports them. Not V1.

### 6.4 Sitemap & robots

- `app/sitemap.ts` — generates entries for every `{locale, slug}` pair plus brand landings, from `properties/index.ts`.
- `app/robots.ts` — `allow: /`, references the sitemap. No V1 disallows.
- Adding a property requires zero sitemap edits.

### 6.5 Open Graph / Twitter

From `generateMetadata`, using `Property.name[locale]`, `Property.description[locale]`, and `Property.images[0]` as the OG image. Site-level fallback (`/public/og/default.jpg`) only for brand landings — property pages fail to build without at least one image (enforced in 6.8).

### 6.6 Image SEO

- `<Image alt>` is enforced by the `PropertyImage` type requiring `alt: Localized<string>`.
- Filenames under `/public/properties/<slug>/` use descriptive kebab-case (`living-room-balcony.jpg`, not `IMG_3391.jpg`). Documented in `docs/owner-setup.md`.

### 6.7 NAP consistency

Name / Address / Phone across GBP, JSON-LD, footer, and landing page copy must match exactly. Single source of truth is the property TypeScript file; all four surfaces derive from it.

### 6.8 Build-time guards

`scripts/validate-content.ts` runs as a `prebuild` hook and fails the build on:
- Missing `Localized<T>` field for any locale
- Missing required `Property` fields (address, coords, googleMapsUrl, ≥1 image)
- Missing `alt[locale]` on any image
- `description[locale]` shorter than 140 chars
- Slug collisions across properties

Error messages name the offending file and field.

---

## 7. Testing, Validation, Definition of Done

### 7.1 Test coverage

V1 is a static marketing site. No e2e, no high coverage target. Tests focus on silent-failure paths:

| Area | Test type | Notes |
|---|---|---|
| `src/lib/cta.ts` | Unit (Vitest) | See 7.1.1 below |
| `src/lib/money.ts` | Unit | Locale grouping (`1,200,000` vs `1 200 000`) |
| `src/lib/prefill.ts` | Unit | ICU placeholder correctness per locale |
| `src/lib/seo/jsonLd.ts` | Unit + snapshot | One snapshot per `{locale, slug}`; see 7.1.2 |
| `scripts/validate-content.ts` | Unit | Ensures missing-field detection fires |
| `app/sitemap.ts`, `app/robots.ts` | Unit | Sitemap completeness per property × locale |

#### 7.1.1 `normalizeWhatsappNumber` — required cases

```
"+84 912 345 678"        → "84912345678"
"+84-912-345-678"        → "84912345678"
"+84(912)345-678"        → "84912345678"
""                       → throws
"not a number"           → throws
"+" + <less than 8 digits> → throws
```

#### 7.1.2 JSON-LD snapshot — required assertions

For each `{locale, slug}` snapshot:
- `url` matches that locale's canonical URL
- `name` is the localized value for that locale
- `address` present with `streetAddress`, `addressLocality`, `addressCountry`
- `geo` present with `latitude`, `longitude`

### 7.2 Build-time validation

Covered in 5.7 and 6.8. `scripts/validate-content.ts` runs pre-build and fails loud.

### 7.3 V1 launch smoke test

Per `docs/launch-checklist.md`, executed before pointing GBP at a property:

1. `/en/<slug>` loads, all 7 content sections render, no console errors.
2. `/ru/<slug>` loads, all 7 content sections render, no console errors.
3. Hero WhatsApp CTA → opens WA with pre-filled message containing property name.
4. Room CTA → opens WA with pre-filled message containing **room** + property name.
5. Language toggle on a property page stays on that property.
6. Sticky mobile CTA appears on scroll; hides when hero CTA is in view (test on actual phone or DevTools mobile viewport).
7. Unsupported locale (`/de/<slug>`) returns 404.
8. Lighthouse mobile: **Performance ≥ 90**, **SEO ≥ 90**, **Accessibility ≥ 85** (no regressions across rebuilds), **Best Practices ≥ 85**.
9. `hreflang`, canonical, and JSON-LD present in page source for both locales.
10. Sitemap includes both locale URLs for the property.
11. CTA click fires a Plausible `CTA Click` event — verified in DevTools → Network tab and/or Plausible realtime dashboard.

### 7.4 Definition of Done (V1, one property live)

Replaces PRD §15. A property is done when:

- [ ] `src/content/properties/<slug>.ts` exists with real photos, copy, rooms, coords.
- [ ] `scripts/validate-content.ts` passes.
- [ ] Build passes, page deployed to production on Vercel.
- [ ] GBP website URL points to the UTM-tagged canonical URL (6.2).
- [ ] Owner has configured WA Business greeting + quick replies.
- [ ] Launch checklist (7.3) all items pass.
- [ ] Plausible dashboard shows test traffic + test CTA Click event.
- [ ] At least one successful end-to-end test message received via WhatsApp by the owner (test number or owner's secondary device), confirming the funnel actually delivers a message — not just that the link opens.
- [ ] `docs/owner-setup.md` updated with anything learned during launch.

### 7.5 Success metrics (Phase 1 baseline)

Replaces PRD §12. All measured in Plausible unless noted:

- **Pageviews on `/[locale]/<slug>`** — baseline for everything else.
- **CTA Click rate** = `CTA Click` events ÷ unique pageviews (not total events), per property.
- **Channel split** — `channel=whatsapp` vs `channel=messenger` share.
- **Source attribution** — % of sessions with `utm_source=google_maps`. This should be the dominant source; if not, Maps optimization is failing.
- **Owner-reported bookings per month** — email/message forwards, tallied manually.
- **Derived booking-to-click ratio** — reported bookings ÷ CTA Click count. Direction indicator only.

No numeric targets set. Phase 1 is baseline-finding. Phase 2 retrospective sets real targets.

**Failure signals:**
- **Poor conversion:** high pageviews + low CTA Click rate (< 3% as V1 starting threshold, re-baseline after two weeks of real data). Likely a copy, hero image, or CTA placement issue — not a Maps-ranking issue.
- **Poor visibility:** low total pageviews + healthy CTR. Maps visibility is the bottleneck, not the page.

### 7.6 Out of scope for V1 testing

- No Playwright / Cypress e2e.
- No visual regression.
- No cross-browser matrix beyond Lighthouse mobile Chromium.
- No load testing (static on Vercel edge).

---

## 8. Open Items & Phase 2+ Backlog

Not V1 blockers; tracked so they don't get lost:

- **GDPR posture** — re-check before launch if inbound EU traffic is expected. Plausible is cookieless, so the bar is low.
- **Photo hosting migration** — move from committed repo assets to Vercel Blob / R2 when repo exceeds ~5 properties or photo churn is painful.
- **Owner-only booking form** (Q2 option ii) — replaces email-based reporting if the owner wants it.
- **WhatsApp Business API** (Q2 option iii, Q3 advanced) — closes the full funnel loop at the cost of real backend infra.
- **Additional locales** (`vi` likely, given Vietnamese client) — `Localized<T>` type will surface everywhere it's needed.
- **Schema.org lodging enrichment** — `checkinTime`, `amenityFeature`, etc., once the owner provides stable values.
- **A/B testing** — once there's enough traffic to make it meaningful.
- **Additional properties** — Phase 2 scales the same codebase; each property is ~a day of setup plus owner content collection.

---

## 9. Relationship to the PRD

This spec is the implementation source of truth. The PRD (`direct-booking-funnel-prd.md`) is retained for product context. Where they disagree, this spec wins. Specific deltas:

- PRD §8 "auto-reply" is clarified: no programmatic auto-reply exists (`wa.me` is consumer-only). V1 uses client-side pre-fill + owner-configured WA Business greeting.
- PRD §9 data model is replaced by Section 2 above (types fleshed out, `Money` / `PropertyImage` / `Localized<T>` formalized).
- PRD §12 metrics are replaced by Section 7.5.
- PRD §15 Definition of Done is replaced by Section 7.4.
- PRD §4 Non-Goals is extended: no admin UI, no CMS, no server-side click redirects, no cookie banner, no A/B testing in V1.
