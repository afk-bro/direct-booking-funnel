# Content and i18n rules

## The one i18n rule

In every `app/**/layout.tsx` and `app/**/page.tsx` inside a `[locale]` segment,
`setRequestLocale(locale)` **must be the first statement in the component body**,
before any call to `getTranslations`, `useTranslations`, or any other hook.

Violations cause Next.js to silently opt the route into dynamic rendering,
which breaks `generateStaticParams` builds, sitemaps, and analytics.

## Content validation

- Every `Localized<T>` field must be populated for every supported locale in
  `site.supportedLocales`.
- `description[locale]` must be ≥ 140 characters.
- Every property requires at least one image, with non-empty `alt[locale]` for
  each locale.
- Slugs are unique across `properties/`.

These rules are enforced by `scripts/validate-content.ts`, which runs as
`prebuild`. Build fails if any rule is violated.
