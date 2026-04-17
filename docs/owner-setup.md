# Owner setup (per property)

Follow these steps to onboard a new TMH property. The engineer handles the code change (`src/content/properties/<slug>.ts`); the owner handles Google Business Profile (GBP) and WhatsApp Business.

## 1. Google Business Profile

1. Claim the GBP listing (or create it) for the property.
2. Set the category to the most specific accurate type (e.g., "Serviced apartment", "Vacation rental"). This matters for Maps ranking.
3. Add at least 10 high-quality photos. Minimum 1200px on the long edge. Exterior, living area, kitchen, bedroom, bathroom, view.
4. Set the **Website URL** to:
   ```
   https://tmhhouse.com/en/<slug>?utm_source=google_maps&utm_medium=gbp&utm_campaign=<slug>
   ```
   Replace `<slug>` with the value from `src/content/properties/<slug>.ts`.
5. Set NAP (Name / Address / Phone) exactly as it appears in the property TypeScript file. Any mismatch between GBP and the page hurts ranking.
6. Verify the listing via postcard or phone.

## 2. Photos in the codebase

Drop all photos under `public/properties/<slug>/`. Filenames must be descriptive kebab-case:

- `hero.jpg`
- `living-room.jpg`
- `kitchen.jpg`
- `bedroom-main.jpg`
- `bathroom.jpg`
- `view-balcony.jpg`

Minimum 1200px on long edge; 4:3 aspect ratio for hero. JPEG preferred.

## 3. WhatsApp Business

Install **WhatsApp Business** (not consumer WhatsApp) on the number the site links to.

1. Settings → Business tools → **Greeting message** → enable.
2. Set greeting to:
   > Hi! Thanks for messaging TMH House. We'll get back to you shortly. If urgent, please include check-in date, check-out date, and number of guests.
3. Settings → Business tools → **Quick replies**. Create at least:
   - `/rates` → "Our nightly rate is … VND. Breakfast is included for stays over 2 nights."
   - `/location` → "We're in … district. 10 min walk from the old quarter. Google Maps: <link>"
   - `/availability` → "For what dates would you like to check availability?"

## 4. Property content

Write or update `src/content/properties/<slug>.ts`. See `tmh-house-1.ts` as a template. Required:

- `slug` — matches the URL segment.
- `name`, `tagline`, `description` — all locales (EN + RU).
- `description` ≥ 140 characters per locale.
- `location.googleMapsUrl` — point to the GBP listing (use the **shortlink** from GBP's "Share" menu).
- `coords` — from GBP, to 4 decimals.
- `amenities` — all locales.
- At least one room.
- At least one image with `alt` in all locales.

Run the validator:
```bash
npm run validate:content
```

## 5. Pre-launch checklist

See `docs/launch-checklist.md` for the smoke test before pointing GBP at the site.
