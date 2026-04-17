# Content and i18n rules

## The one i18n rule

In every `app/**/layout.tsx` and `app/**/page.tsx` inside a `[locale]` segment,
`setRequestLocale(locale)` **must be called before any translation API access**
(`getTranslations`, `useTranslations`, `NextIntlClientProvider` with server-side
messages, etc.). It comes right after you resolve the `locale` param and
validate it — nothing else may touch i18n state before it.

Violations cause Next.js to silently opt the route into dynamic rendering,
which breaks `generateStaticParams` builds, sitemaps, and analytics.

## Content validation

The validator (`scripts/validate-content.ts`, run as `prebuild`) fails the build on:

- Any `Localized<T>` string field missing or empty for any locale in
  `site.supportedLocales` — applies to `name`, `tagline`, `description`,
  `location.{address,city,country}`, and every image's `alt`.
- Any `Localized<string[]>` field missing or containing only empty strings for
  any locale — applies to `amenities` and each `room.features`.
- `description[locale]` shorter than 140 characters.
- `testimonials[].quote[locale]` missing or empty for any locale.
- Missing `location.googleMapsUrl`.
- Non-numeric `location.coords.{lat,lng}`.
- Property with zero images.
- `room.price.amount` not a number.
- Slug collisions across the property registry.
