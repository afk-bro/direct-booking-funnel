# Direct Booking Funnel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a multi-property, bilingual (EN/RU) static marketing site for TMH House that routes users from Google Business Profile listings into WhatsApp/Messenger conversations, with CTA tracking via Plausible.

**Architecture:** Next.js 15 App Router, fully prerendered at build time via `generateStaticParams` for every `[locale] × [slug]` pair. One TypeScript file per property under `src/content/properties/`. Pure-logic libraries (`cta`, `money`, `prefill`, `jsonLd`) are TDD'd with Vitest; UI components are verified via manual smoke test. No application backend: no DB, no API routes, no auth, no sessions.

**Tech Stack:** Next.js 15, TypeScript (strict), Tailwind v4, `next-intl` 3.x, Vitest 2.x, Plausible analytics, Vercel hosting.

**Source spec:** `docs/superpowers/specs/2026-04-17-direct-booking-funnel-design.md`. Where this plan and the spec disagree, the spec wins — stop and update the plan.

---

## File Structure

All paths are relative to the project root.

```
src/
  content/
    README.md                     — one-pager: "setRequestLocale must be first; content validation rules"
    site.ts                       — global config (brand, locales, default WA number, domain, currency)
    properties/
      types.ts                    — Locale, Localized<T>, Money, PropertyImage, Room, Property
      index.ts                    — re-exports all property files as a typed array
      tmh-house-1.ts              — first property (stub content for V1)

  lib/
    money.ts                      — formatMoney(money, locale)
    cta.ts                        — normalizeWhatsappNumber, buildWhatsappUrl, buildMessengerUrl, resolveWhatsappNumber
    prefill.ts                    — buildPrefill(t, kind, vars)
    seo/
      jsonLd.ts                   — buildPropertyJsonLd(property, locale)

  components/
    layout/
      Header.tsx
      Footer.tsx
      LanguageToggle.tsx
    property/
      Hero.tsx
      Gallery.tsx
      Rooms.tsx
      RoomCard.tsx
      Amenities.tsx
      Location.tsx
      TrustSignals.tsx
      CtaRepeat.tsx
    cta/
      WhatsappCta.tsx             — single source of truth for wa.me + Plausible event
      MessengerCta.tsx
      StickyMobileCta.tsx
    ui/
      ImageViewer.tsx             — minimal tap-to-expand
      Icon.tsx

  i18n/
    config.ts                     — shared supportedLocales + defaultLocale for next-intl
    request.ts                    — next-intl getRequestConfig

  middleware.ts                   — locale negotiation on `/`

app/
  layout.tsx                      — root <html> without locale (needed because middleware redirects `/`)
  [locale]/
    layout.tsx                    — setRequestLocale + metadata + Plausible + Header/Footer
    page.tsx                      — brand landing
    [slug]/
      page.tsx                    — property page + JSON-LD + generateMetadata
  sitemap.ts
  robots.ts
  globals.css                     — Tailwind entry
  favicon.ico
  not-found.tsx                   — 404 for unsupported locale prefixes

messages/
  en.json
  ru.json

public/
  properties/
    _placeholder/
      hero.jpg
      room-1.jpg
      gallery-1.jpg
  og/
    default.jpg                   — 1200x630 site-level fallback OG image

scripts/
  validate-content.ts             — prebuild hook; fails on missing localized fields, short descriptions, slug collisions

tests/
  lib/
    money.test.ts
    cta.test.ts
    prefill.test.ts
    seo/jsonLd.test.ts
  scripts/
    validate-content.test.ts
  app/
    sitemap.test.ts
    robots.test.ts

docs/
  owner-setup.md                  — GBP setup, UTM URL, photo filename rules, WA Business config
  launch-checklist.md             — smoke test steps from spec §7.3

Config:
  next.config.ts
  tsconfig.json                   — strict mode on
  tailwind.config.ts
  postcss.config.mjs
  package.json
  vitest.config.ts
  eslint.config.mjs
  .prettierrc.json
  .gitignore                      — already exists; extend
  .nvmrc                          — pin Node version
```

---

## Conventions

- **Commit style:** Conventional Commits (`feat:`, `test:`, `chore:`, `docs:`). One focused commit per task.
- **TDD:** Pure-logic files (`src/lib/*`, `scripts/validate-content.ts`) are test-first. Components are not.
- **Strict TS:** `tsconfig.json` has `strict: true`. No `any`, no `!` non-null assertions unless justified in a comment.
- **Imports:** Use the `@/` alias for `src/` (configured in `tsconfig.json`).
- **Test runner:** `npm test` runs Vitest. `npm run test:watch` for watch mode.
- **Before each task's first step**, verify you're on the right branch and the working tree is clean (`git status`).

---

## Task 1: Initialize Next.js project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `app/layout.tsx`, `app/globals.css`, `.gitignore` (extend), `.nvmrc`, `eslint.config.mjs`

- [ ] **Step 1: Run Next.js create in place**

The directory already contains `LICENSE`, `direct-booking-funnel-prd.md`, and `docs/`. Run the official scaffolder into a temp directory, then move files in.

```bash
cd "$(dirname "$PWD")"
npx --yes create-next-app@15 direct-booking-funnel-scaffold \
  --typescript --tailwind --eslint --app --turbopack \
  --import-alias "@/*" --use-npm --no-git
# (Intentionally NOT passing --src-dir: we want app/ at root and src/ reserved for modules.)
# Move the scaffold files into the existing repo (keep LICENSE, docs/, PRD, .git)
rsync -a --exclude=.git --exclude=LICENSE --exclude=.gitignore --exclude=README.md \
  direct-booking-funnel-scaffold/ direct-booking-funnel/
# Merge .gitignore
cat direct-booking-funnel-scaffold/.gitignore >> direct-booking-funnel/.gitignore
rm -rf direct-booking-funnel-scaffold
cd direct-booking-funnel
# Create the src/ tree for modules (app/ stays at root)
mkdir -p src/lib src/lib/seo src/content/properties src/components/layout \
  src/components/property src/components/cta src/components/ui src/i18n \
  messages public/properties public/og scripts tests/lib tests/lib/seo \
  tests/scripts tests/app docs/superpowers
```

- [ ] **Step 2: Verify the scaffold**

```bash
npm install
npm run build
```

Expected: build succeeds. If not, resolve before proceeding.

- [ ] **Step 3: Pin Node version**

Create `.nvmrc`:
```
20
```

- [ ] **Step 4: De-duplicate `.gitignore`**

Open `.gitignore` and remove duplicate lines that appeared from concatenation. Keep one block that covers: `node_modules`, `.next`, `out`, `.env*.local`, `.DS_Store`, `*.tsbuildinfo`, `next-env.d.ts`, `.vercel`, coverage output.

- [ ] **Step 5: Verify `tsconfig.json` strict mode and fix `@/*` alias**

Open `tsconfig.json`. Ensure `"strict": true` is present (Next.js scaffold sets this by default).

Without `--src-dir`, create-next-app sets `"paths": { "@/*": ["./*"] }`. We want the alias to resolve to `src/` so imports like `@/lib/cta` work. Change the `paths` entry to:

```json
"paths": {
  "@/*": ["./src/*"]
}
```

Save the file.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "chore: scaffold next.js 15 project with typescript, tailwind, eslint"
```

---

## Task 2: Set up Vitest

**Files:**
- Create: `vitest.config.ts`
- Modify: `package.json` (add scripts + devDeps)

- [ ] **Step 1: Install Vitest + jsdom**

```bash
npm install -D vitest @vitest/coverage-v8 jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    globals: false,
    reporters: 'default',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/lib/**', 'scripts/**'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

- [ ] **Step 3: Add test scripts to `package.json`**

Add to the `"scripts"` object:
```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

- [ ] **Step 4: Verify Vitest runs**

```bash
npm test
```

Expected: exits 0 with "No test files found" (no tests yet).

- [ ] **Step 5: Commit**

```bash
git add vitest.config.ts package.json package-lock.json
git commit -m "chore: add vitest with jsdom and testing-library"
```

---

## Task 3: Define site config and Locale type

**Files:**
- Create: `src/content/site.ts`

- [ ] **Step 1: Write `src/content/site.ts`**

```ts
export const site = {
  brand: 'TMH House',
  defaultWhatsappNumber: '+84900000000',
  defaultCurrency: 'VND',
  domain: 'tmhhouse.com',
  baseUrl: 'https://tmhhouse.com',
  supportedLocales: ['en', 'ru'],
  defaultLocale: 'en',
} as const;

export type SupportedLocale = typeof site.supportedLocales[number];
```

Note: `+84900000000` is a syntactically valid E.164 placeholder. It will be replaced by the real number before launch (see `docs/owner-setup.md`).

- [ ] **Step 2: Verify TS compile**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/content/site.ts
git commit -m "feat: add site-level config with supported locales"
```

---

## Task 4: Define property types

**Files:**
- Create: `src/content/properties/types.ts`

- [ ] **Step 1: Write types**

```ts
import { site, type SupportedLocale } from '../site';

export type Locale = SupportedLocale;
export type Localized<T> = Record<Locale, T>;

export type Currency = 'VND' | 'USD' | 'EUR' | 'THB' | 'RUB';

export type Money = {
  amount: number;
  currency: Currency;
  per: 'night' | 'stay';
};

export type PropertyImage = {
  src: string;
  alt: Localized<string>;
};

export type Room = {
  id: string;
  name: Localized<string>;
  price: Money;
  features: Localized<string[]>;
  images: PropertyImage[];
};

export type Testimonial = {
  quote: Localized<string>;
  author: string;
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
    whatsappNumber?: string;
    messengerPageId?: string;
  };
  amenities: Localized<string[]>;
  rooms: Room[];
  images: PropertyImage[];
  trustSignals: {
    googleReviewsUrl?: string;
    testimonials?: Testimonial[];
  };
};

export { site };
```

- [ ] **Step 2: Verify TS compile**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/content/properties/types.ts
git commit -m "feat: add property, room, money, and localized types"
```

---

## Task 5: TDD `formatMoney`

**Files:**
- Create: `tests/lib/money.test.ts`, `src/lib/money.ts`

- [ ] **Step 1: Write failing tests**

```ts
// tests/lib/money.test.ts
import { describe, it, expect } from 'vitest';
import { formatMoney } from '@/lib/money';

describe('formatMoney', () => {
  it('formats VND in English with comma grouping and no decimals', () => {
    expect(
      formatMoney({ amount: 1200000, currency: 'VND', per: 'night' }, 'en')
    ).toBe('1,200,000 VND');
  });

  it('formats VND in Russian with narrow-no-break-space grouping and no decimals', () => {
    // U+202F NARROW NO-BREAK SPACE is what Intl emits for ru-RU currency grouping
    expect(
      formatMoney({ amount: 1200000, currency: 'VND', per: 'night' }, 'ru')
    ).toBe('1\u00A0200\u00A0000 VND');
  });

  it('formats USD in English', () => {
    expect(
      formatMoney({ amount: 99, currency: 'USD', per: 'night' }, 'en')
    ).toBe('99 USD');
  });

  it('returns the currency code as a suffix (not a symbol) for consistency', () => {
    expect(
      formatMoney({ amount: 5000, currency: 'THB', per: 'stay' }, 'en')
    ).toBe('5,000 THB');
  });

  it('does not emit decimal digits for any supported currency', () => {
    expect(
      formatMoney({ amount: 1234, currency: 'EUR', per: 'night' }, 'en')
    ).toBe('1,234 EUR');
  });
});
```

- [ ] **Step 2: Run to confirm failure**

```bash
npm test -- tests/lib/money.test.ts
```

Expected: FAIL (module not found).

- [ ] **Step 3: Implement `formatMoney`**

```ts
// src/lib/money.ts
import type { Locale } from '@/content/properties/types';
import type { Money } from '@/content/properties/types';

export function formatMoney(money: Money, locale: Locale): string {
  const grouping = new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'en-US', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
    useGrouping: true,
  }).format(money.amount);
  // Russian NumberFormat uses U+00A0 (NO-BREAK SPACE) between groups.
  // We keep the default; callers should render these as-is.
  return `${grouping} ${money.currency}`;
}
```

Note: Intl in Node may emit `U+00A0` or `U+202F` depending on version. The test asserts `\u00A0`. If a Node version emits `\u202F`, normalize in the implementation:
```ts
return `${grouping.replace(/\u202F/g, '\u00A0')} ${money.currency}`;
```

- [ ] **Step 4: Run tests to verify pass**

```bash
npm test -- tests/lib/money.test.ts
```

Expected: all 5 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/money.ts tests/lib/money.test.ts
git commit -m "feat: add formatMoney with locale-aware grouping"
```

---

## Task 6: TDD `normalizeWhatsappNumber`

**Files:**
- Create: `tests/lib/cta.test.ts`, `src/lib/cta.ts`

- [ ] **Step 1: Write failing tests**

```ts
// tests/lib/cta.test.ts
import { describe, it, expect } from 'vitest';
import { normalizeWhatsappNumber } from '@/lib/cta';

describe('normalizeWhatsappNumber', () => {
  it('strips spaces', () => {
    expect(normalizeWhatsappNumber('+84 912 345 678')).toBe('84912345678');
  });

  it('strips hyphens', () => {
    expect(normalizeWhatsappNumber('+84-912-345-678')).toBe('84912345678');
  });

  it('strips parentheses', () => {
    expect(normalizeWhatsappNumber('+84(912)345-678')).toBe('84912345678');
  });

  it('accepts a bare E.164 string', () => {
    expect(normalizeWhatsappNumber('+84912345678')).toBe('84912345678');
  });

  it('throws on empty string', () => {
    expect(() => normalizeWhatsappNumber('')).toThrow();
  });

  it('throws on non-numeric input', () => {
    expect(() => normalizeWhatsappNumber('not a number')).toThrow();
  });

  it('throws when fewer than 8 digits remain after stripping', () => {
    expect(() => normalizeWhatsappNumber('+1234567')).toThrow();
  });

  it('throws when missing leading +', () => {
    expect(() => normalizeWhatsappNumber('84912345678')).toThrow();
  });
});
```

- [ ] **Step 2: Run to confirm failure**

```bash
npm test -- tests/lib/cta.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement**

```ts
// src/lib/cta.ts
export type E164Number = string; // stored as "+84912345678"

export function normalizeWhatsappNumber(number: E164Number): string {
  if (typeof number !== 'string' || number.length === 0) {
    throw new Error('WhatsApp number is empty');
  }
  if (!number.startsWith('+')) {
    throw new Error(`WhatsApp number must start with "+" (E.164): ${number}`);
  }
  const digits = number.slice(1).replace(/\D/g, '');
  if (digits.length < 8) {
    throw new Error(`WhatsApp number has too few digits: ${number}`);
  }
  if (digits.length === 0) {
    throw new Error(`WhatsApp number has no digits: ${number}`);
  }
  return digits;
}
```

- [ ] **Step 4: Verify pass**

```bash
npm test -- tests/lib/cta.test.ts
```

Expected: all 8 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/cta.ts tests/lib/cta.test.ts
git commit -m "feat: add E.164 whatsapp number normalization"
```

---

## Task 7: TDD WhatsApp/Messenger URL builders + number resolution

**Files:**
- Modify: `tests/lib/cta.test.ts`, `src/lib/cta.ts`

- [ ] **Step 1: Append tests**

```ts
// tests/lib/cta.test.ts (append)
import {
  buildWhatsappUrl,
  buildMessengerUrl,
  resolveWhatsappNumber,
} from '@/lib/cta';
import type { Property } from '@/content/properties/types';

const mkProperty = (override?: Partial<Property['contact']>): Property => ({
  slug: 'p',
  name: { en: 'P', ru: 'П' },
  tagline: { en: '', ru: '' },
  description: { en: '', ru: '' },
  location: {
    address: { en: '', ru: '' },
    city: { en: '', ru: '' },
    country: { en: '', ru: '' },
    coords: { lat: 0, lng: 0 },
    googleMapsUrl: '',
  },
  contact: override ?? {},
  amenities: { en: [], ru: [] },
  rooms: [],
  images: [],
  trustSignals: {},
});

describe('buildWhatsappUrl', () => {
  it('encodes the message and normalizes the number', () => {
    const url = buildWhatsappUrl({
      number: '+84 912 345 678',
      message: 'Hi! Book TMH House 1.',
    });
    expect(url).toBe(
      'https://wa.me/84912345678?text=Hi!%20Book%20TMH%20House%201.'
    );
  });

  it('encodes newlines as %0A', () => {
    const url = buildWhatsappUrl({ number: '+84912345678', message: 'a\nb' });
    expect(url).toBe('https://wa.me/84912345678?text=a%0Ab');
  });
});

describe('buildMessengerUrl', () => {
  it('concatenates the page id', () => {
    expect(buildMessengerUrl('tmh.house')).toBe('https://m.me/tmh.house');
  });
});

describe('resolveWhatsappNumber', () => {
  it('returns the property override when set', () => {
    const p = mkProperty({ whatsappNumber: '+84999999999' });
    expect(resolveWhatsappNumber(p)).toBe('+84999999999');
  });

  it('falls back to site.defaultWhatsappNumber when override missing', () => {
    const p = mkProperty();
    expect(resolveWhatsappNumber(p)).toMatch(/^\+/);
  });

  it('throws when neither override nor default is set', async () => {
    // simulate missing default by monkey-patching
    const cta = await import('@/lib/cta');
    const original = cta.__resolveDefault;
    try {
      cta.__setResolveDefault(() => '');
      expect(() => resolveWhatsappNumber(mkProperty())).toThrow();
    } finally {
      cta.__setResolveDefault(original);
    }
  });
});
```

- [ ] **Step 2: Run tests to confirm failure**

```bash
npm test -- tests/lib/cta.test.ts
```

Expected: FAIL on missing exports.

- [ ] **Step 3: Extend `src/lib/cta.ts`**

```ts
// src/lib/cta.ts (append)
import { site } from '@/content/site';
import type { Property } from '@/content/properties/types';

// Indirection so tests can simulate a missing default without env juggling.
let __resolveDefault = (): string => site.defaultWhatsappNumber;
export function __setResolveDefault(fn: () => string): void {
  __resolveDefault = fn;
}
export { __resolveDefault };

export function buildWhatsappUrl(opts: {
  number: E164Number;
  message: string;
}): string {
  const digits = normalizeWhatsappNumber(opts.number);
  const text = encodeURIComponent(opts.message);
  return `https://wa.me/${digits}?text=${text}`;
}

export function buildMessengerUrl(pageId: string): string {
  if (!pageId) throw new Error('messengerPageId is empty');
  return `https://m.me/${pageId}`;
}

export function resolveWhatsappNumber(property: Property): E164Number {
  const override = property.contact.whatsappNumber;
  if (override) return override;
  const fallback = __resolveDefault();
  if (!fallback) {
    throw new Error(
      `No WhatsApp number for property "${property.slug}" and no site default set`
    );
  }
  return fallback;
}
```

- [ ] **Step 4: Verify pass**

```bash
npm test -- tests/lib/cta.test.ts
```

Expected: all tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/cta.ts tests/lib/cta.test.ts
git commit -m "feat: add whatsapp/messenger url builders and number resolver"
```

---

## Task 8: TDD `buildPrefill`

**Files:**
- Create: `tests/lib/prefill.test.ts`, `src/lib/prefill.ts`

- [ ] **Step 1: Write failing tests**

```ts
// tests/lib/prefill.test.ts
import { describe, it, expect } from 'vitest';
import { buildPrefill } from '@/lib/prefill';

type Dict = Record<string, string>;
const mkT = (dict: Dict) => (key: string, vars?: Record<string, string>) => {
  let out = dict[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, v);
  return out;
};

describe('buildPrefill', () => {
  it('builds property message with propertyName substituted', () => {
    const t = mkT({ 'prefill.property': 'Hi! I would like to book {propertyName}.' });
    expect(buildPrefill(t, 'property', { propertyName: 'TMH House 1' })).toBe(
      'Hi! I would like to book TMH House 1.'
    );
  });

  it('builds room message with both roomName and propertyName', () => {
    const t = mkT({
      'prefill.room': 'Hi! I would like the {roomName} at {propertyName}.',
    });
    expect(
      buildPrefill(t, 'room', { roomName: 'Deluxe', propertyName: 'TMH House 1' })
    ).toBe('Hi! I would like the Deluxe at TMH House 1.');
  });

  it('builds brand message with brand substituted', () => {
    const t = mkT({ 'prefill.brand': 'Hi! I am interested in {brand}.' });
    expect(buildPrefill(t, 'brand', { brand: 'TMH House' })).toBe(
      'Hi! I am interested in TMH House.'
    );
  });

  it('throws if required vars for kind are missing', () => {
    const t = mkT({ 'prefill.property': 'Hi {propertyName}' });
    // @ts-expect-error — missing required var
    expect(() => buildPrefill(t, 'property', {})).toThrow();
  });
});
```

- [ ] **Step 2: Run to confirm failure**

```bash
npm test -- tests/lib/prefill.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement**

```ts
// src/lib/prefill.ts
type Translate = (key: string, vars?: Record<string, string>) => string;

export type PrefillKind = 'brand' | 'property' | 'room';

type VarsFor<K extends PrefillKind> =
  K extends 'brand' ? { brand: string } :
  K extends 'property' ? { propertyName: string } :
  K extends 'room' ? { roomName: string; propertyName: string } :
  never;

export function buildPrefill<K extends PrefillKind>(
  t: Translate,
  kind: K,
  vars: VarsFor<K>
): string {
  // Validate that all expected vars are present
  const required: string[] =
    kind === 'brand' ? ['brand']
    : kind === 'property' ? ['propertyName']
    : ['roomName', 'propertyName'];
  for (const name of required) {
    if (!(name in vars) || !(vars as Record<string, string>)[name]) {
      throw new Error(`buildPrefill: missing required var "${name}" for kind "${kind}"`);
    }
  }
  return t(`prefill.${kind}`, vars as Record<string, string>);
}
```

- [ ] **Step 4: Verify pass**

```bash
npm test -- tests/lib/prefill.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/prefill.ts tests/lib/prefill.test.ts
git commit -m "feat: add type-safe buildPrefill helper"
```

---

## Task 9: TDD JSON-LD builder with per-locale snapshots

**Files:**
- Create: `tests/lib/seo/jsonLd.test.ts`, `src/lib/seo/jsonLd.ts`

- [ ] **Step 1: Write failing tests**

```ts
// tests/lib/seo/jsonLd.test.ts
import { describe, it, expect } from 'vitest';
import { buildPropertyJsonLd } from '@/lib/seo/jsonLd';
import type { Property } from '@/content/properties/types';

const fixture: Property = {
  slug: 'tmh-house-1',
  name: { en: 'TMH House 1', ru: 'ТМХ Дом 1' },
  tagline: { en: 'tag', ru: 'тег' },
  description: { en: 'English description ' + 'x'.repeat(200), ru: 'Русское описание ' + 'x'.repeat(200) },
  location: {
    address: { en: '1 Main St', ru: '1 Главная' },
    city: { en: 'Hanoi', ru: 'Ханой' },
    country: { en: 'Vietnam', ru: 'Вьетнам' },
    coords: { lat: 21.0285, lng: 105.8542 },
    googleMapsUrl: 'https://maps.google.com/?cid=1',
  },
  contact: { whatsappNumber: '+84912345678' },
  amenities: { en: ['Wifi'], ru: ['Вайфай'] },
  rooms: [],
  images: [{ src: '/properties/tmh-house-1/hero.jpg', alt: { en: 'hero', ru: 'герой' } }],
  trustSignals: {},
};

describe('buildPropertyJsonLd', () => {
  it('uses the EN canonical URL for en locale', () => {
    const ld = buildPropertyJsonLd(fixture, 'en');
    expect(ld.url).toBe('https://tmhhouse.com/en/tmh-house-1');
    expect(ld.name).toBe('TMH House 1');
  });

  it('uses the RU canonical URL and RU name for ru locale', () => {
    const ld = buildPropertyJsonLd(fixture, 'ru');
    expect(ld.url).toBe('https://tmhhouse.com/ru/tmh-house-1');
    expect(ld.name).toBe('ТМХ Дом 1');
  });

  it('includes address fields', () => {
    const ld = buildPropertyJsonLd(fixture, 'en');
    expect(ld.address).toMatchObject({
      '@type': 'PostalAddress',
      streetAddress: '1 Main St',
      addressLocality: 'Hanoi',
      addressCountry: 'Vietnam',
    });
  });

  it('includes geo coordinates', () => {
    const ld = buildPropertyJsonLd(fixture, 'en');
    expect(ld.geo).toMatchObject({
      '@type': 'GeoCoordinates',
      latitude: 21.0285,
      longitude: 105.8542,
    });
  });

  it('includes sameAs pointing to GBP url', () => {
    const ld = buildPropertyJsonLd(fixture, 'en');
    expect(ld.sameAs).toContain('https://maps.google.com/?cid=1');
  });

  it('includes telephone when contact.whatsappNumber is set', () => {
    const ld = buildPropertyJsonLd(fixture, 'en');
    expect(ld.telephone).toBe('+84912345678');
  });

  it('snapshot, en', () => {
    expect(buildPropertyJsonLd(fixture, 'en')).toMatchSnapshot();
  });

  it('snapshot, ru', () => {
    expect(buildPropertyJsonLd(fixture, 'ru')).toMatchSnapshot();
  });
});
```

- [ ] **Step 2: Run to confirm failure**

```bash
npm test -- tests/lib/seo/jsonLd.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement**

```ts
// src/lib/seo/jsonLd.ts
import { site } from '@/content/site';
import type { Locale, Property } from '@/content/properties/types';

export type PropertyJsonLd = {
  '@context': 'https://schema.org';
  '@type': 'LodgingBusiness';
  name: string;
  description: string;
  image: string[];
  address: {
    '@type': 'PostalAddress';
    streetAddress: string;
    addressLocality: string;
    addressCountry: string;
  };
  geo: {
    '@type': 'GeoCoordinates';
    latitude: number;
    longitude: number;
  };
  url: string;
  telephone?: string;
  sameAs?: string[];
};

export function buildPropertyJsonLd(property: Property, locale: Locale): PropertyJsonLd {
  const url = `${site.baseUrl}/${locale}/${property.slug}`;
  const sameAs = property.location.googleMapsUrl ? [property.location.googleMapsUrl] : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: property.name[locale],
    description: property.description[locale],
    image: property.images.map((i) => `${site.baseUrl}${i.src}`),
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.location.address[locale],
      addressLocality: property.location.city[locale],
      addressCountry: property.location.country[locale],
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: property.location.coords.lat,
      longitude: property.location.coords.lng,
    },
    url,
    telephone: property.contact.whatsappNumber,
    sameAs,
  };
}
```

The concrete type is `LodgingBusiness` per the spec §6.3 guidance. If TMH is categorized differently in GBP, update the `@type` and re-snapshot.

- [ ] **Step 4: Verify pass**

```bash
npm test -- tests/lib/seo/jsonLd.test.ts
```

Expected: PASS, snapshots written.

- [ ] **Step 5: Commit**

```bash
git add src/lib/seo/jsonLd.ts tests/lib/seo/jsonLd.test.ts tests/lib/seo/__snapshots__
git commit -m "feat: add property json-ld builder with per-locale url"
```

---

## Task 10: TDD content validator

**Files:**
- Create: `tests/scripts/validate-content.test.ts`, `scripts/validate-content.ts`

- [ ] **Step 1: Write failing tests**

```ts
// tests/scripts/validate-content.test.ts
import { describe, it, expect } from 'vitest';
import { validateProperties } from '@/../scripts/validate-content';
import type { Property } from '@/content/properties/types';

const longDesc = (tag: string) => (tag + ' ').repeat(40); // ≈ 200 chars

const valid = (overrides: Partial<Property> = {}): Property => ({
  slug: 'p',
  name: { en: 'P', ru: 'П' },
  tagline: { en: 't', ru: 'т' },
  description: { en: longDesc('English'), ru: longDesc('Русский') },
  location: {
    address: { en: 'a', ru: 'а' },
    city: { en: 'c', ru: 'г' },
    country: { en: 'co', ru: 'ст' },
    coords: { lat: 1, lng: 2 },
    googleMapsUrl: 'https://maps.google.com/?cid=1',
  },
  contact: {},
  amenities: { en: ['Wifi'], ru: ['Вайфай'] },
  rooms: [],
  images: [{ src: '/p/hero.jpg', alt: { en: 'h', ru: 'з' } }],
  trustSignals: {},
  ...overrides,
});

describe('validateProperties', () => {
  it('accepts a fully valid property', () => {
    const errors = validateProperties([valid()]);
    expect(errors).toEqual([]);
  });

  it('flags missing localized fields', () => {
    const p = valid();
    // @ts-expect-error — intentional
    p.name = { en: 'P' };
    const errors = validateProperties([p]);
    expect(errors.join('\n')).toMatch(/name.*ru/);
  });

  it('flags descriptions shorter than 140 chars', () => {
    const p = valid({ description: { en: 'short', ru: 'коротко' } });
    const errors = validateProperties([p]);
    expect(errors.some((e) => /description.*en/.test(e))).toBe(true);
    expect(errors.some((e) => /description.*ru/.test(e))).toBe(true);
  });

  it('flags a property with no images', () => {
    const p = valid({ images: [] });
    const errors = validateProperties([p]);
    expect(errors.some((e) => /at least one image/.test(e))).toBe(true);
  });

  it('flags missing alt text per locale', () => {
    const p = valid();
    // @ts-expect-error — intentional
    p.images[0].alt = { en: 'h' };
    const errors = validateProperties([p]);
    expect(errors.some((e) => /alt.*ru/.test(e))).toBe(true);
  });

  it('flags missing required location fields', () => {
    const p = valid();
    p.location.googleMapsUrl = '';
    const errors = validateProperties([p]);
    expect(errors.some((e) => /googleMapsUrl/.test(e))).toBe(true);
  });

  it('flags slug collisions', () => {
    const a = valid({ slug: 'dup' });
    const b = valid({ slug: 'dup' });
    const errors = validateProperties([a, b]);
    expect(errors.some((e) => /duplicate slug.*dup/.test(e))).toBe(true);
  });
});
```

- [ ] **Step 2: Run to confirm failure**

```bash
npm test -- tests/scripts/validate-content.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement**

```ts
// scripts/validate-content.ts
import { site } from '@/content/site';
import type { Locale, Property, Localized } from '@/content/properties/types';

const MIN_DESC = 140;

function missing(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

function checkLocalizedString(
  path: string,
  field: Localized<string> | undefined,
  errors: string[]
): void {
  if (!field) {
    errors.push(`${path}: missing entirely`);
    return;
  }
  for (const locale of site.supportedLocales) {
    if (missing(field[locale as Locale])) {
      errors.push(`${path}.${locale}: missing or empty`);
    }
  }
}

export function validateProperties(properties: Property[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();

  for (const p of properties) {
    const base = `property "${p.slug}"`;

    if (seen.has(p.slug)) errors.push(`${base}: duplicate slug "${p.slug}"`);
    seen.add(p.slug);

    checkLocalizedString(`${base}.name`, p.name, errors);
    checkLocalizedString(`${base}.tagline`, p.tagline, errors);
    checkLocalizedString(`${base}.description`, p.description, errors);

    for (const locale of site.supportedLocales) {
      const desc = p.description?.[locale as Locale];
      if (desc && desc.length < MIN_DESC) {
        errors.push(`${base}.description.${locale}: too short (${desc.length} < ${MIN_DESC})`);
      }
    }

    checkLocalizedString(`${base}.location.address`, p.location?.address, errors);
    checkLocalizedString(`${base}.location.city`, p.location?.city, errors);
    checkLocalizedString(`${base}.location.country`, p.location?.country, errors);
    if (missing(p.location?.googleMapsUrl)) {
      errors.push(`${base}.location.googleMapsUrl: missing`);
    }
    if (typeof p.location?.coords?.lat !== 'number' || typeof p.location?.coords?.lng !== 'number') {
      errors.push(`${base}.location.coords: must be { lat, lng } numbers`);
    }

    if (!p.images || p.images.length === 0) {
      errors.push(`${base}.images: at least one image required`);
    } else {
      p.images.forEach((img, i) => {
        if (missing(img.src)) errors.push(`${base}.images[${i}].src: missing`);
        checkLocalizedString(`${base}.images[${i}].alt`, img.alt, errors);
      });
    }

    for (const [ri, room] of (p.rooms ?? []).entries()) {
      checkLocalizedString(`${base}.rooms[${ri}].name`, room.name, errors);
      if (typeof room.price?.amount !== 'number') {
        errors.push(`${base}.rooms[${ri}].price.amount: must be a number`);
      }
    }
  }

  return errors;
}

async function run(): Promise<void> {
  const mod = await import('@/content/properties');
  const errors = validateProperties(mod.properties);
  if (errors.length > 0) {
    for (const e of errors) console.error(`content-validation: ${e}`);
    process.exit(1);
  }
  console.log(`content-validation: ${mod.properties.length} property(ies) OK`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run();
}
```

- [ ] **Step 4: Verify pass**

```bash
npm test -- tests/scripts/validate-content.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/validate-content.ts tests/scripts/validate-content.test.ts
git commit -m "feat: add content validation with per-locale and slug-collision checks"
```

---

## Task 11: Hook validator into prebuild

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install `tsx` for script execution**

```bash
npm install -D tsx
```

- [ ] **Step 2: Add prebuild script**

In `package.json` under `"scripts"`:
```json
{
  "prebuild": "tsx scripts/validate-content.ts",
  "validate:content": "tsx scripts/validate-content.ts"
}
```

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: run content validator before build"
```

(The script won't actually run successfully until Task 12 creates `src/content/properties/index.ts`. That's fine — we're wiring now and content fills in next.)

---

## Task 12: Add placeholder photos and first property stub

**Files:**
- Create: `public/properties/_placeholder/hero.jpg`, `public/properties/_placeholder/gallery-1.jpg`, `public/properties/_placeholder/gallery-2.jpg`, `public/properties/_placeholder/room-1.jpg`
- Create: `public/og/default.jpg`
- Create: `src/content/properties/tmh-house-1.ts`

- [ ] **Step 1: Generate placeholder images**

Any 4:3 JPEG ≥ 1200px wide works. Create four placeholders plus one OG image (1200x630). Use ImageMagick if available:

```bash
mkdir -p public/properties/_placeholder public/og
magick -size 1600x1200 xc:"#2b2b2b" -fill white -gravity center \
  -pointsize 80 -annotate +0+0 "TMH House — Hero" \
  public/properties/_placeholder/hero.jpg
magick -size 1600x1200 xc:"#333" -fill white -gravity center \
  -pointsize 64 -annotate +0+0 "Gallery 1" \
  public/properties/_placeholder/gallery-1.jpg
magick -size 1600x1200 xc:"#3a3a3a" -fill white -gravity center \
  -pointsize 64 -annotate +0+0 "Gallery 2" \
  public/properties/_placeholder/gallery-2.jpg
magick -size 1600x1200 xc:"#444" -fill white -gravity center \
  -pointsize 64 -annotate +0+0 "Room 1" \
  public/properties/_placeholder/room-1.jpg
magick -size 1200x630 xc:"#111" -fill white -gravity center \
  -pointsize 96 -annotate +0+0 "TMH House" \
  public/og/default.jpg
```

If ImageMagick is unavailable, use any image editor or download any 4:3 public-domain JPEG and rename it.

- [ ] **Step 2: Write the first property file**

```ts
// src/content/properties/tmh-house-1.ts
import type { Property } from './types';

export const tmhHouse1: Property = {
  slug: 'tmh-house-1',
  name: {
    en: 'TMH House 1',
    ru: 'ТМХ Хаус 1',
  },
  tagline: {
    en: 'Modern apartment in the heart of the city',
    ru: 'Современные апартаменты в сердце города',
  },
  description: {
    en:
      'TMH House 1 is a modern, fully-equipped apartment located a short walk from the main attractions. ' +
      'Enjoy high-speed Wi-Fi, a quiet bedroom, a fully-equipped kitchen, and a balcony overlooking the street. ' +
      'Ideal for short stays, remote work, or family visits. Message us on WhatsApp to check availability.',
    ru:
      'ТМХ Хаус 1 — это современная полностью оборудованная квартира в нескольких минутах ходьбы от главных ' +
      'достопримечательностей. Быстрый Wi-Fi, тихая спальня, кухня с полным набором техники и балкон с видом на улицу. ' +
      'Подходит для коротких поездок, удалённой работы и семейного отдыха. Напишите нам в WhatsApp, чтобы узнать о наличии.',
  },
  location: {
    address: { en: '123 Example Street', ru: '123 Примерная улица' },
    city: { en: 'Hanoi', ru: 'Ханой' },
    country: { en: 'Vietnam', ru: 'Вьетнам' },
    coords: { lat: 21.0285, lng: 105.8542 },
    googleMapsUrl: 'https://maps.google.com/?cid=PLACEHOLDER',
  },
  contact: {
    // intentionally empty; falls back to site.defaultWhatsappNumber
  },
  amenities: {
    en: ['Free Wi-Fi', 'Air conditioning', 'Fully equipped kitchen', 'Washing machine', 'Balcony'],
    ru: ['Бесплатный Wi-Fi', 'Кондиционер', 'Кухня со всем оборудованием', 'Стиральная машина', 'Балкон'],
  },
  rooms: [
    {
      id: 'deluxe',
      name: { en: 'Deluxe Apartment', ru: 'Делюкс-апартаменты' },
      price: { amount: 1200000, currency: 'VND', per: 'night' },
      features: {
        en: ['Sleeps 2', 'King bed', 'City view'],
        ru: ['2 гостя', 'Большая кровать', 'Вид на город'],
      },
      images: [
        { src: '/properties/_placeholder/room-1.jpg', alt: { en: 'Room 1 bed', ru: 'Кровать в номере 1' } },
      ],
    },
  ],
  images: [
    { src: '/properties/_placeholder/hero.jpg', alt: { en: 'TMH House 1 exterior', ru: 'Вид ТМХ Хаус 1 снаружи' } },
    { src: '/properties/_placeholder/gallery-1.jpg', alt: { en: 'Living area', ru: 'Гостиная' } },
    { src: '/properties/_placeholder/gallery-2.jpg', alt: { en: 'Kitchen', ru: 'Кухня' } },
  ],
  trustSignals: {},
};
```

- [ ] **Step 3: Commit**

```bash
git add public/ src/content/properties/tmh-house-1.ts
git commit -m "feat: add first property stub and placeholder photos"
```

---

## Task 13: Property index

**Files:**
- Create: `src/content/properties/index.ts`

- [ ] **Step 1: Write the index**

```ts
// src/content/properties/index.ts
import { tmhHouse1 } from './tmh-house-1';
import type { Property } from './types';

export const properties: readonly Property[] = [
  tmhHouse1,
];

export function getPropertyBySlug(slug: string): Property | undefined {
  return properties.find((p) => p.slug === slug);
}
```

- [ ] **Step 2: Verify validator passes now**

```bash
npm run validate:content
```

Expected: `content-validation: 1 property(ies) OK`.

- [ ] **Step 3: Commit**

```bash
git add src/content/properties/index.ts
git commit -m "feat: export property registry and lookup helper"
```

---

## Task 14: Install and configure `next-intl`

**Files:**
- Create: `src/i18n/config.ts`, `src/i18n/request.ts`
- Modify: `next.config.ts`

- [ ] **Step 1: Install**

```bash
npm install next-intl@^3
```

- [ ] **Step 2: Write `src/i18n/config.ts`**

```ts
import { site } from '@/content/site';

export const locales = site.supportedLocales;
export const defaultLocale = site.defaultLocale;
export type AppLocale = typeof locales[number];

export function isValidLocale(l: string): l is AppLocale {
  return (locales as readonly string[]).includes(l);
}
```

- [ ] **Step 3: Write `src/i18n/request.ts`**

```ts
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { isValidLocale } from './config';

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = (await requestLocale) ?? undefined;
  if (!locale || !isValidLocale(locale)) notFound();
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return { locale, messages };
});
```

- [ ] **Step 4: Wire the plugin in `next.config.ts`**

```ts
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};

export default withNextIntl(nextConfig);
```

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/i18n next.config.ts
git commit -m "chore: configure next-intl with shared locale source of truth"
```

---

## Task 15: Message files

**Files:**
- Create: `messages/en.json`, `messages/ru.json`

- [ ] **Step 1: Write `messages/en.json`**

```json
{
  "nav": {
    "menu": "Menu",
    "switchLanguage": "Русский"
  },
  "brand": {
    "tagline": "Book direct. Stay comfortable.",
    "listAllCta": "See all properties"
  },
  "hero": {
    "bookCta": "Message us on WhatsApp",
    "scrollHint": "See details"
  },
  "rooms": {
    "sectionTitle": "Rooms",
    "perNight": "/night",
    "perStay": "/stay",
    "fromLabel": "from"
  },
  "amenities": {
    "sectionTitle": "Amenities"
  },
  "location": {
    "sectionTitle": "Location",
    "openInMaps": "Open in Google Maps",
    "addressLabel": "Address"
  },
  "trust": {
    "sectionTitle": "Why guests choose us",
    "googleReviews": "Read reviews on Google",
    "readMore": "Read more"
  },
  "gallery": {
    "sectionTitle": "Photos"
  },
  "cta": {
    "messageOnWhatsapp": "Message on WhatsApp",
    "messageOnMessenger": "Message on Messenger"
  },
  "prefill": {
    "brand": "Hi! I'm interested in staying at {brand}. Which property would you recommend?",
    "property": "Hi! I'd like to book {propertyName}.\nCheck-in: ___\nCheck-out: ___\nGuests: ___",
    "room": "Hi! I'd like to book the {roomName} at {propertyName}.\nCheck-in: ___\nCheck-out: ___\nGuests: ___"
  },
  "footer": {
    "contact": "Contact",
    "legal": "© {year} TMH House. All rights reserved."
  },
  "errors": {
    "notFoundTitle": "Page not found",
    "notFoundBody": "The page you were looking for doesn't exist."
  }
}
```

- [ ] **Step 2: Write `messages/ru.json`**

```json
{
  "nav": {
    "menu": "Меню",
    "switchLanguage": "English"
  },
  "brand": {
    "tagline": "Бронируйте напрямую. Отдыхайте с комфортом.",
    "listAllCta": "Смотреть все объекты"
  },
  "hero": {
    "bookCta": "Написать в WhatsApp",
    "scrollHint": "Подробнее"
  },
  "rooms": {
    "sectionTitle": "Номера",
    "perNight": "/ночь",
    "perStay": "/заезд",
    "fromLabel": "от"
  },
  "amenities": {
    "sectionTitle": "Удобства"
  },
  "location": {
    "sectionTitle": "Расположение",
    "openInMaps": "Открыть в Google Картах",
    "addressLabel": "Адрес"
  },
  "trust": {
    "sectionTitle": "Почему нас выбирают",
    "googleReviews": "Отзывы в Google",
    "readMore": "Подробнее"
  },
  "gallery": {
    "sectionTitle": "Фотографии"
  },
  "cta": {
    "messageOnWhatsapp": "Написать в WhatsApp",
    "messageOnMessenger": "Написать в Messenger"
  },
  "prefill": {
    "brand": "Здравствуйте! Я хотел бы остановиться в {brand}. Какой объект вы порекомендуете?",
    "property": "Здравствуйте! Я хотел бы забронировать {propertyName}.\nЗаезд: ___\nОтъезд: ___\nГостей: ___",
    "room": "Здравствуйте! Я хотел бы забронировать {roomName} в {propertyName}.\nЗаезд: ___\nОтъезд: ___\nГостей: ___"
  },
  "footer": {
    "contact": "Контакты",
    "legal": "© {year} TMH House. Все права защищены."
  },
  "errors": {
    "notFoundTitle": "Страница не найдена",
    "notFoundBody": "Страница, которую вы искали, не существует."
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add messages/
git commit -m "feat: add en and ru message files"
```

---

## Task 16: Locale negotiation middleware

**Files:**
- Create: `src/middleware.ts`

- [ ] **Step 1: Write middleware**

```ts
// src/middleware.ts
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from '@/i18n/config';

export default createMiddleware({
  locales: [...locales],
  defaultLocale,
  localePrefix: 'always',
  localeDetection: true,
  alternateLinks: false, // we emit alternates manually via generateMetadata
});

export const config = {
  matcher: ['/((?!_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'],
};
```

- [ ] **Step 2: Commit**

```bash
git add src/middleware.ts
git commit -m "feat: add locale-negotiation middleware"
```

---

## Task 17: Content README (the one i18n rule)

**Files:**
- Create: `src/content/README.md`

- [ ] **Step 1: Write the rule doc**

```markdown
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
```

- [ ] **Step 2: Commit**

```bash
git add src/content/README.md
git commit -m "docs: document i18n rule and content validation policy"
```

---

## Task 18: Root app layout + not-found

**Files:**
- Modify: `app/layout.tsx`
- Create: `app/not-found.tsx`

- [ ] **Step 1: Replace `app/layout.tsx`**

The Next.js scaffold generated a layout at `app/layout.tsx`. Replace it with a minimal root layout that exists only so Next.js has an HTML shell for `/` before the middleware redirect.

```tsx
// app/layout.tsx
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

Note: this layout is intentionally without `<html>` / `<body>` — those live in `app/[locale]/layout.tsx`, which wraps every rendered page. The root layout exists because Next.js requires it, not because it renders anything meaningful.

- [ ] **Step 2: Create `app/not-found.tsx`**

```tsx
// app/not-found.tsx
export default function NotFound() {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '4rem', textAlign: 'center' }}>
        <h1>Page not found</h1>
        <p>The page you were looking for doesn&apos;t exist.</p>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx app/not-found.tsx
git commit -m "feat: add root layout shell and global not-found"
```

---

## Task 19: Locale layout

**Files:**
- Create: `app/[locale]/layout.tsx`

- [ ] **Step 1: Write the layout**

```tsx
// app/[locale]/layout.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import { site } from '@/content/site';
import { locales, isValidLocale } from '@/i18n/config';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import Script from 'next/script';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  return {
    metadataBase: new URL(site.baseUrl),
    title: { default: site.brand, template: `%s — ${site.brand}` },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: '/en',
        ru: '/ru',
        'x-default': `/${site.defaultLocale}`,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);
  const messages = (await import(`../../messages/${locale}.json`)).default;
  const t = await getTranslations({ locale, namespace: 'footer' });
  void t; // reserved for future layout translations

  return (
    <html lang={locale}>
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Header locale={locale} />
          <main>{children}</main>
          <Footer locale={locale} />
        </NextIntlClientProvider>
        <Script
          defer
          data-domain={site.domain}
          src="https://plausible.io/js/script.js"
        />
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/[locale]/layout.tsx
git commit -m "feat: add locale layout with setRequestLocale and plausible"
```

(This task will not build until Task 20 adds `Header` and `Footer`.)

---

## Task 20: Header + LanguageToggle

**Files:**
- Create: `src/components/layout/Header.tsx`, `src/components/layout/LanguageToggle.tsx`

- [ ] **Step 1: Write `LanguageToggle`**

```tsx
// src/components/layout/LanguageToggle.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, type AppLocale } from '@/i18n/config';

export function LanguageToggle({ current }: { current: AppLocale }) {
  const pathname = usePathname() ?? '/';
  const other = locales.find((l) => l !== current) ?? current;
  // Replace the first /<locale> segment with the other locale.
  const nextPath = pathname.replace(/^\/(en|ru)(?=\/|$)/, `/${other}`);
  return (
    <Link
      href={nextPath}
      className="rounded-md border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-50"
      aria-label={`Switch language to ${other.toUpperCase()}`}
    >
      {other.toUpperCase()}
    </Link>
  );
}
```

- [ ] **Step 2: Write `Header`**

```tsx
// src/components/layout/Header.tsx
import Link from 'next/link';
import { site } from '@/content/site';
import { LanguageToggle } from './LanguageToggle';
import type { AppLocale } from '@/i18n/config';

export function Header({ locale }: { locale: AppLocale }) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-sm border-b border-neutral-200">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href={`/${locale}`} className="text-lg font-semibold tracking-tight">
          {site.brand}
        </Link>
        <LanguageToggle current={locale} />
      </div>
    </header>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/Header.tsx src/components/layout/LanguageToggle.tsx
git commit -m "feat: add Header and LanguageToggle components"
```

---

## Task 21: Footer

**Files:**
- Create: `src/components/layout/Footer.tsx`

- [ ] **Step 1: Write `Footer`**

```tsx
// src/components/layout/Footer.tsx
import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/config';

export async function Footer({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  return (
    <footer className="mt-16 border-t border-neutral-200 py-8">
      <div className="mx-auto max-w-5xl px-4 text-sm text-neutral-600">
        {t('legal', { year: String(new Date().getFullYear()) })}
      </div>
    </footer>
  );
}
```

- [ ] **Step 2: Verify build compiles through layout + header/footer**

```bash
npm run build
```

Expected: build passes, but pages aren't created yet so routes will 404. That's fine.

If build fails on the missing `[locale]/page.tsx` (it won't — Next.js allows layouts without pages so long as nothing renders them), proceed. If it does fail: add a minimal `app/[locale]/page.tsx` returning `null` temporarily, to be replaced in Task 32.

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/Footer.tsx
git commit -m "feat: add Footer with translated legal line"
```

---

## Task 22: `WhatsappCta`

**Files:**
- Create: `src/components/cta/WhatsappCta.tsx`

- [ ] **Step 1: Write component**

```tsx
// src/components/cta/WhatsappCta.tsx
'use client';
import { buildWhatsappUrl } from '@/lib/cta';
import type { AppLocale } from '@/i18n/config';

declare global {
  interface Window {
    plausible?: (event: string, opts?: { props?: Record<string, unknown> }) => void;
  }
}

type Context = 'hero' | 'room' | 'repeat' | 'sticky' | 'brand';

export function WhatsappCta(props: {
  number: string;
  message: string;
  property: string;
  context: Context;
  locale: AppLocale;
  room?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const href = buildWhatsappUrl({ number: props.number, message: props.message });

  const onClick = () => {
    try {
      window.plausible?.('CTA Click', {
        props: {
          channel: 'whatsapp',
          property: props.property,
          context: props.context,
          locale: props.locale,
          room: props.room,
        },
      });
    } catch {
      // tracking is best-effort; never block the click
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={props.className}
      data-cta="whatsapp"
      data-context={props.context}
    >
      {props.children}
    </a>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/cta/WhatsappCta.tsx
git commit -m "feat: add WhatsappCta with best-effort plausible tracking"
```

---

## Task 23: `MessengerCta`

**Files:**
- Create: `src/components/cta/MessengerCta.tsx`

- [ ] **Step 1: Write component**

```tsx
// src/components/cta/MessengerCta.tsx
'use client';
import { buildMessengerUrl } from '@/lib/cta';
import type { AppLocale } from '@/i18n/config';

type Context = 'hero' | 'room' | 'repeat' | 'sticky' | 'brand';

export function MessengerCta(props: {
  pageId: string;
  property: string;
  context: Context;
  locale: AppLocale;
  className?: string;
  children: React.ReactNode;
}) {
  const href = buildMessengerUrl(props.pageId);

  const onClick = () => {
    try {
      window.plausible?.('CTA Click', {
        props: {
          channel: 'messenger',
          property: props.property,
          context: props.context,
          locale: props.locale,
        },
      });
    } catch {
      /* best-effort */
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={props.className}
      data-cta="messenger"
      data-context={props.context}
    >
      {props.children}
    </a>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/cta/MessengerCta.tsx
git commit -m "feat: add MessengerCta with plausible tracking"
```

---

## Task 24: `StickyMobileCta`

**Files:**
- Create: `src/components/cta/StickyMobileCta.tsx`

- [ ] **Step 1: Write component**

```tsx
// src/components/cta/StickyMobileCta.tsx
'use client';
import { useEffect, useRef, useState } from 'react';

export function StickyMobileCta({
  heroAnchorId,
  children,
}: {
  heroAnchorId: string;
  children: React.ReactNode;
}) {
  const [heroVisible, setHeroVisible] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const target = document.getElementById(heroAnchorId);
    if (!target) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setHeroVisible(entry.isIntersecting);
      },
      { threshold: 0 }
    );
    obs.observe(target);
    observerRef.current = obs;
    return () => obs.disconnect();
  }, [heroAnchorId]);

  if (heroVisible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 block md:hidden bg-white/95 backdrop-blur-sm border-t border-neutral-200 p-3">
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/cta/StickyMobileCta.tsx
git commit -m "feat: add StickyMobileCta using IntersectionObserver"
```

---

## Task 25: `Hero`

**Files:**
- Create: `src/components/property/Hero.tsx`

- [ ] **Step 1: Write component**

```tsx
// src/components/property/Hero.tsx
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { buildPrefill } from '@/lib/prefill';
import { resolveWhatsappNumber } from '@/lib/cta';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Hero({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale });
  const hero = property.images[0];
  if (!hero) throw new Error(`Property "${property.slug}" has no images — should have been caught by content validator`);

  const message = buildPrefill((k, v) => t(k, v), 'property', {
    propertyName: property.name[locale],
  });
  const number = resolveWhatsappNumber(property);

  return (
    <section id="hero" className="relative">
      <div className="relative h-[60vh] min-h-[380px] w-full overflow-hidden">
        <Image
          src={hero.src}
          alt={hero.alt[locale]}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/30 to-black/60" />
      </div>
      <div className="relative -mt-32 mx-auto max-w-3xl px-4 pb-8 text-white">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {property.name[locale]}
        </h1>
        <p className="mt-3 text-lg text-white/90">{property.tagline[locale]}</p>
        <div className="mt-6">
          <WhatsappCta
            number={number}
            message={message}
            property={property.slug}
            context="hero"
            locale={locale}
            className="inline-flex items-center justify-center rounded-md bg-green-600 px-5 py-3 text-base font-medium text-white hover:bg-green-700"
          >
            {t('hero.bookCta')}
          </WhatsappCta>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/property/Hero.tsx
git commit -m "feat: add property Hero with whatsapp cta"
```

---

## Task 26: `Gallery` + `ImageViewer`

**Files:**
- Create: `src/components/ui/ImageViewer.tsx`, `src/components/property/Gallery.tsx`

- [ ] **Step 1: Write `ImageViewer`**

```tsx
// src/components/ui/ImageViewer.tsx
'use client';
import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';

export function ImageViewer({
  images,
}: {
  images: Array<{ src: string; alt: string }>;
}) {
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            className="relative aspect-[4/3] overflow-hidden rounded-md focus:outline-none focus:ring-2 focus:ring-green-600"
            onClick={() => setOpen(i)}
            aria-label={`Expand: ${img.alt}`}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 640px) 33vw, 50vw"
              className="object-cover"
            />
          </button>
        ))}
      </div>
      {open !== null && images[open] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          onClick={close}
        >
          <div className="relative max-h-full max-w-5xl">
            <Image
              src={images[open].src}
              alt={images[open].alt}
              width={1600}
              height={1200}
              className="h-auto max-h-[90vh] w-auto object-contain"
            />
          </div>
          <button
            type="button"
            onClick={close}
            className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}
```

- [ ] **Step 2: Write `Gallery`**

```tsx
// src/components/property/Gallery.tsx
import { getTranslations } from 'next-intl/server';
import { ImageViewer } from '@/components/ui/ImageViewer';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Gallery({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'gallery' });
  const images = property.images.slice(1).map((i) => ({ src: i.src, alt: i.alt[locale] }));
  if (images.length === 0) return null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      <ImageViewer images={images} />
    </section>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/ImageViewer.tsx src/components/property/Gallery.tsx
git commit -m "feat: add Gallery and tap-to-expand ImageViewer"
```

---

## Task 27: `RoomCard` + `Rooms`

**Files:**
- Create: `src/components/property/RoomCard.tsx`, `src/components/property/Rooms.tsx`

- [ ] **Step 1: Write `RoomCard`**

```tsx
// src/components/property/RoomCard.tsx
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { resolveWhatsappNumber } from '@/lib/cta';
import { formatMoney } from '@/lib/money';
import { buildPrefill } from '@/lib/prefill';
import type { AppLocale } from '@/i18n/config';
import type { Property, Room } from '@/content/properties/types';

export async function RoomCard({
  property,
  room,
  locale,
}: {
  property: Property;
  room: Room;
  locale: AppLocale;
}) {
  const t = await getTranslations({ locale });
  const img = room.images[0];
  const number = resolveWhatsappNumber(property);
  const message = buildPrefill((k, v) => t(k, v), 'room', {
    roomName: room.name[locale],
    propertyName: property.name[locale],
  });
  const priceSuffix = room.price.per === 'night' ? t('rooms.perNight') : t('rooms.perStay');

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-neutral-200">
      {img && (
        <div className="relative aspect-[16/10] w-full">
          <Image src={img.src} alt={img.alt[locale]} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="text-lg font-semibold">{room.name[locale]}</h3>
        <p className="text-neutral-700">
          <span className="text-neutral-500">{t('rooms.fromLabel')} </span>
          <span className="font-semibold">{formatMoney(room.price, locale)}</span>
          <span className="text-neutral-500">{priceSuffix}</span>
        </p>
        <ul className="list-disc pl-5 text-sm text-neutral-700">
          {room.features[locale].map((f) => <li key={f}>{f}</li>)}
        </ul>
        <div className="mt-auto">
          <WhatsappCta
            number={number}
            message={message}
            property={property.slug}
            context="room"
            locale={locale}
            room={room.id}
            className="inline-flex items-center justify-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            {t('cta.messageOnWhatsapp')}
          </WhatsappCta>
        </div>
      </div>
    </article>
  );
}
```

- [ ] **Step 2: Write `Rooms`**

```tsx
// src/components/property/Rooms.tsx
import { getTranslations } from 'next-intl/server';
import { RoomCard } from './RoomCard';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Rooms({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'rooms' });
  if (property.rooms.length === 0) return null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {property.rooms.map((room) => (
          <RoomCard key={room.id} property={property} room={room} locale={locale} />
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/property/RoomCard.tsx src/components/property/Rooms.tsx
git commit -m "feat: add Rooms section with RoomCard and per-room cta"
```

---

## Task 28: `Amenities`

**Files:**
- Create: `src/components/property/Amenities.tsx`

- [ ] **Step 1: Write component**

```tsx
// src/components/property/Amenities.tsx
import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Amenities({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'amenities' });
  const list = property.amenities[locale];
  if (list.length === 0) return null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      <ul className="grid grid-cols-2 gap-2 text-neutral-800 sm:grid-cols-3">
        {list.map((a) => (
          <li key={a} className="rounded-md border border-neutral-200 px-3 py-2 text-sm">
            {a}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/property/Amenities.tsx
git commit -m "feat: add Amenities section"
```

---

## Task 29: `Location`

**Files:**
- Create: `src/components/property/Location.tsx`

- [ ] **Step 1: Write component**

```tsx
// src/components/property/Location.tsx
import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Location({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'location' });
  const { address, city, country, coords, googleMapsUrl } = property.location;

  // Google Maps static tile via generic URL (no API key) — a satellite/road image we can link-out to.
  // The static-map API requires a key; we use a plain iframe-free fallback: a styled div with coords,
  // plus a clear link to the GBP listing. This keeps V1 keyless.
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="rounded-md border border-neutral-200 p-4 text-sm">
          <p className="font-medium">{t('addressLabel')}</p>
          <p className="mt-1">{address[locale]}</p>
          <p>{city[locale]}, {country[locale]}</p>
          <p className="mt-1 text-neutral-500">
            {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
          </p>
        </div>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50"
        >
          {t('openInMaps')}
        </a>
      </div>
    </section>
  );
}
```

Note: we deliberately skip the Google Static Maps tile because it requires an API key. The text card + GBP link-out is spec-compliant (§6.1) and V1-appropriate. A tile can be added later.

- [ ] **Step 2: Commit**

```bash
git add src/components/property/Location.tsx
git commit -m "feat: add Location section with gbp link-out"
```

---

## Task 30: `TrustSignals`

**Files:**
- Create: `src/components/property/TrustSignals.tsx`

- [ ] **Step 1: Write component**

```tsx
// src/components/property/TrustSignals.tsx
import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function TrustSignals({ property, locale }: { property: Property; locale: AppLocale }) {
  const { googleReviewsUrl, testimonials } = property.trustSignals;
  const hasContent = Boolean(googleReviewsUrl) || (testimonials && testimonials.length > 0);
  if (!hasContent) return null;

  const t = await getTranslations({ locale, namespace: 'trust' });
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      {googleReviewsUrl && (
        <a
          href={googleReviewsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-md border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50"
        >
          {t('googleReviews')}
        </a>
      )}
      {testimonials && testimonials.length > 0 && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {testimonials.map((x) => (
            <blockquote key={x.author} className="rounded-md border border-neutral-200 p-4">
              <p className="text-neutral-800">&ldquo;{x.quote[locale]}&rdquo;</p>
              <footer className="mt-2 text-sm text-neutral-500">— {x.author}</footer>
            </blockquote>
          ))}
        </div>
      )}
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/property/TrustSignals.tsx
git commit -m "feat: add TrustSignals with conditional rendering"
```

---

## Task 31: `CtaRepeat`

**Files:**
- Create: `src/components/property/CtaRepeat.tsx`

- [ ] **Step 1: Write component**

```tsx
// src/components/property/CtaRepeat.tsx
import { getTranslations } from 'next-intl/server';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { resolveWhatsappNumber } from '@/lib/cta';
import { buildPrefill } from '@/lib/prefill';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function CtaRepeat({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale });
  const number = resolveWhatsappNumber(property);
  const message = buildPrefill((k, v) => t(k, v), 'property', {
    propertyName: property.name[locale],
  });
  return (
    <section className="bg-neutral-50 py-12">
      <div className="mx-auto max-w-5xl px-4 text-center">
        <h2 className="mb-4 text-2xl font-semibold">{property.name[locale]}</h2>
        <p className="mb-6 text-neutral-600">{property.tagline[locale]}</p>
        <WhatsappCta
          number={number}
          message={message}
          property={property.slug}
          context="repeat"
          locale={locale}
          className="inline-flex items-center justify-center rounded-md bg-green-600 px-5 py-3 text-base font-medium text-white hover:bg-green-700"
        >
          {t('cta.messageOnWhatsapp')}
        </WhatsappCta>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/property/CtaRepeat.tsx
git commit -m "feat: add CtaRepeat section"
```

---

## Task 32: Brand landing page

**Files:**
- Create: `app/[locale]/page.tsx`

- [ ] **Step 1: Write brand landing**

```tsx
// app/[locale]/page.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { site } from '@/content/site';
import { locales, isValidLocale, type AppLocale } from '@/i18n/config';
import { properties } from '@/content/properties';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { buildPrefill } from '@/lib/prefill';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'brand' });
  return {
    title: site.brand,
    description: t('tagline'),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: '/en',
        ru: '/ru',
        'x-default': `/${site.defaultLocale}`,
      },
    },
    openGraph: {
      title: site.brand,
      description: t('tagline'),
      url: `${site.baseUrl}/${locale}`,
      images: ['/og/default.jpg'],
      locale,
      type: 'website',
    },
  };
}

export default async function BrandLanding({
  params,
}: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale });
  const appLocale = locale as AppLocale;
  const brandMessage = buildPrefill((k, v) => t(k, v), 'brand', { brand: site.brand });

  return (
    <>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{site.brand}</h1>
        <p className="mt-3 text-lg text-neutral-600">{t('brand.tagline')}</p>
        <div className="mt-6">
          <WhatsappCta
            number={site.defaultWhatsappNumber}
            message={brandMessage}
            property="_brand"
            context="brand"
            locale={appLocale}
            className="inline-flex items-center justify-center rounded-md bg-green-600 px-5 py-3 text-base font-medium text-white hover:bg-green-700"
          >
            {t('cta.messageOnWhatsapp')}
          </WhatsappCta>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 pb-16">
        <ul className="grid gap-4 md:grid-cols-2">
          {properties.map((p) => {
            const hero = p.images[0];
            return (
              <li key={p.slug}>
                <Link href={`/${locale}/${p.slug}`} className="block overflow-hidden rounded-lg border border-neutral-200 hover:shadow">
                  {hero && (
                    <div className="relative aspect-[16/10] w-full">
                      <Image
                        src={hero.src}
                        alt={hero.alt[appLocale]}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h2 className="text-xl font-semibold">{p.name[appLocale]}</h2>
                    <p className="mt-1 text-sm text-neutral-600">{p.tagline[appLocale]}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/[locale]/page.tsx
git commit -m "feat: add brand landing page with property list"
```

---

## Task 33: Property page

**Files:**
- Create: `app/[locale]/[slug]/page.tsx`

- [ ] **Step 1: Write property page**

```tsx
// app/[locale]/[slug]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { site } from '@/content/site';
import { properties, getPropertyBySlug } from '@/content/properties';
import { locales, isValidLocale, type AppLocale } from '@/i18n/config';
import { Hero } from '@/components/property/Hero';
import { Gallery } from '@/components/property/Gallery';
import { Rooms } from '@/components/property/Rooms';
import { Amenities } from '@/components/property/Amenities';
import { Location } from '@/components/property/Location';
import { TrustSignals } from '@/components/property/TrustSignals';
import { CtaRepeat } from '@/components/property/CtaRepeat';
import { StickyMobileCta } from '@/components/cta/StickyMobileCta';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { buildPropertyJsonLd } from '@/lib/seo/jsonLd';
import { buildPrefill } from '@/lib/prefill';
import { resolveWhatsappNumber } from '@/lib/cta';

export function generateStaticParams() {
  return properties.flatMap((p) => locales.map((locale) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const property = getPropertyBySlug(slug);
  if (!property) return {};
  const name = property.name[locale];
  const description = property.description[locale];
  const hero = property.images[0];

  return {
    title: name,
    description,
    alternates: {
      canonical: `/${locale}/${slug}`,
      languages: {
        en: `/en/${slug}`,
        ru: `/ru/${slug}`,
        'x-default': `/${site.defaultLocale}/${slug}`,
      },
    },
    openGraph: {
      title: name,
      description,
      url: `${site.baseUrl}/${locale}/${slug}`,
      images: hero ? [{ url: hero.src }] : ['/og/default.jpg'],
      locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: name,
      description,
      images: hero ? [hero.src] : ['/og/default.jpg'],
    },
  };
}

export default async function PropertyPage({
  params,
}: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const property = getPropertyBySlug(slug);
  if (!property) notFound();

  const appLocale = locale as AppLocale;
  const t = await getTranslations({ locale });
  const jsonLd = buildPropertyJsonLd(property, appLocale);
  const stickyMessage = buildPrefill((k, v) => t(k, v), 'property', {
    propertyName: property.name[appLocale],
  });
  const stickyNumber = resolveWhatsappNumber(property);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero property={property} locale={appLocale} />
      <Gallery property={property} locale={appLocale} />
      <Rooms property={property} locale={appLocale} />
      <Amenities property={property} locale={appLocale} />
      <Location property={property} locale={appLocale} />
      <TrustSignals property={property} locale={appLocale} />
      <CtaRepeat property={property} locale={appLocale} />
      <StickyMobileCta heroAnchorId="hero">
        <WhatsappCta
          number={stickyNumber}
          message={stickyMessage}
          property={property.slug}
          context="sticky"
          locale={appLocale}
          className="flex items-center justify-center rounded-md bg-green-600 px-4 py-3 text-base font-medium text-white"
        >
          {t('cta.messageOnWhatsapp')}
        </WhatsappCta>
      </StickyMobileCta>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/[locale]/[slug]/page.tsx
git commit -m "feat: add property page with sections, json-ld, and sticky cta"
```

---

## Task 34: Sitemap

**Files:**
- Create: `tests/app/sitemap.test.ts`, `app/sitemap.ts`

- [ ] **Step 1: Write failing test**

```ts
// tests/app/sitemap.test.ts
import { describe, it, expect } from 'vitest';
import sitemap from '@/../app/sitemap';

describe('sitemap', () => {
  it('includes brand landing for every locale', async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain('https://tmhhouse.com/en');
    expect(urls).toContain('https://tmhhouse.com/ru');
  });

  it('includes every property × locale', async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain('https://tmhhouse.com/en/tmh-house-1');
    expect(urls).toContain('https://tmhhouse.com/ru/tmh-house-1');
  });
});
```

- [ ] **Step 2: Run to confirm failure**

```bash
npm test -- tests/app/sitemap.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement sitemap**

```ts
// app/sitemap.ts
import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { properties } from '@/content/properties';
import { locales } from '@/i18n/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const brand = locales.map((locale) => ({
    url: `${site.baseUrl}/${locale}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));
  const props = properties.flatMap((p) =>
    locales.map((locale) => ({
      url: `${site.baseUrl}/${locale}/${p.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 1.0,
    }))
  );
  return [...brand, ...props];
}
```

- [ ] **Step 4: Verify pass**

```bash
npm test -- tests/app/sitemap.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/sitemap.ts tests/app/sitemap.test.ts
git commit -m "feat: generate sitemap from properties and locales"
```

---

## Task 35: Robots

**Files:**
- Create: `tests/app/robots.test.ts`, `app/robots.ts`

- [ ] **Step 1: Write failing test**

```ts
// tests/app/robots.test.ts
import { describe, it, expect } from 'vitest';
import robots from '@/../app/robots';

describe('robots', () => {
  it('allows all and references sitemap', () => {
    const r = robots();
    expect(r.rules).toEqual([{ userAgent: '*', allow: '/' }]);
    expect(r.sitemap).toBe('https://tmhhouse.com/sitemap.xml');
  });
});
```

- [ ] **Step 2: Run to confirm failure**

```bash
npm test -- tests/app/robots.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement**

```ts
// app/robots.ts
import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${site.baseUrl}/sitemap.xml`,
  };
}
```

- [ ] **Step 4: Verify pass**

```bash
npm test -- tests/app/robots.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/robots.ts tests/app/robots.test.ts
git commit -m "feat: add robots.txt referencing sitemap"
```

---

## Task 36: Full build + dev sanity check

**Files:** none modified; verify only

- [ ] **Step 1: Run the full test suite**

```bash
npm test
```

Expected: all tests PASS.

- [ ] **Step 2: Run the build**

```bash
npm run build
```

Expected: build completes with `● (Static)` markers for:
- `/[locale]` (both locales)
- `/[locale]/[slug]` (both locales × one property)
- `/sitemap.xml`
- `/robots.txt`

If any route shows `○ (Dynamic)` or `λ (Server)`, investigate: almost always a missing `setRequestLocale(locale)` call or a dynamic header/cookie read.

- [ ] **Step 3: Start dev server and smoke-check**

```bash
npm run dev
```

Open:
- `http://localhost:3000/` → should redirect to `/en` or `/ru` depending on `Accept-Language`.
- `http://localhost:3000/en` → brand landing renders, language toggle works.
- `http://localhost:3000/en/tmh-house-1` → all 7 content sections visible, no console errors.
- `http://localhost:3000/ru/tmh-house-1` → same, in Russian.
- `http://localhost:3000/de/tmh-house-1` → 404.
- DevTools → Network → click Hero CTA: should see a request to `plausible.io/api/event` (if Plausible is loaded; script is blocked in development by default — acceptable).
- DevTools → Elements → view page source: `<link rel="canonical">`, `<link rel="alternate" hreflang="…">` entries, `<script type="application/ld+json">` should all be present on `/[locale]/[slug]`.

- [ ] **Step 4: Stop the dev server**

- [ ] **Step 5: No commit — verification only**

---

## Task 37: Owner setup doc

**Files:**
- Create: `docs/owner-setup.md`

- [ ] **Step 1: Write the doc**

```markdown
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
```

- [ ] **Step 2: Commit**

```bash
git add docs/owner-setup.md
git commit -m "docs: add owner setup guide for gbp, wa business, and photos"
```

---

## Task 38: Launch checklist doc

**Files:**
- Create: `docs/launch-checklist.md`

- [ ] **Step 1: Write the checklist**

```markdown
# Launch checklist (per property)

Run every item before pointing the GBP website URL at the property page.

- [ ] `/en/<slug>` loads; all 7 content sections render; no console errors.
- [ ] `/ru/<slug>` loads; all 7 content sections render; no console errors.
- [ ] Hero WhatsApp CTA → opens WhatsApp with pre-filled message containing the property name.
- [ ] Room CTA → opens WhatsApp with pre-filled message containing the **room** name and property name.
- [ ] Language toggle on a property page stays on the same property (EN ↔ RU).
- [ ] Sticky mobile CTA appears on scroll; hides when the hero CTA is in view. Test on a real phone or DevTools mobile viewport.
- [ ] Unsupported locale (`/de/<slug>`) returns 404.
- [ ] Lighthouse mobile scores: Performance ≥ 90, SEO ≥ 90, Accessibility ≥ 85, Best Practices ≥ 85.
- [ ] Page source for both locales contains:
  - `<link rel="canonical" href="…/<locale>/<slug>">`
  - `<link rel="alternate" hreflang="en" …>`, `hreflang="ru" …>`, `hreflang="x-default" …>`
  - `<script type="application/ld+json">` with `@type: LodgingBusiness` (or the agreed subtype)
- [ ] Sitemap at `/sitemap.xml` contains both locale URLs for this property.
- [ ] CTA click fires a Plausible `CTA Click` event — verify in DevTools → Network tab (`plausible.io/api/event`) or the Plausible realtime dashboard.
- [ ] Owner has confirmed the WA Business greeting + quick replies are configured.
- [ ] A test message sent by the launch operator actually reaches the owner's WA Business inbox.
- [ ] GBP website URL points to `https://tmhhouse.com/en/<slug>?utm_source=google_maps&utm_medium=gbp&utm_campaign=<slug>`.
- [ ] `docs/owner-setup.md` updated with anything learned.
```

- [ ] **Step 2: Commit**

```bash
git add docs/launch-checklist.md
git commit -m "docs: add v1 launch checklist"
```

---

## Task 39: Final verification

**Files:** none modified; full-stack verification only

- [ ] **Step 1: Clean + reinstall + full test + build**

```bash
rm -rf .next node_modules
npm install
npm test
npm run build
```

Expected:
- `npm test` — all tests PASS (including new snapshot tests).
- `npm run build` — `prebuild` runs validator (passes), then build completes with fully static routes.

- [ ] **Step 2: Verify static rendering**

Open `.next/server/app/[locale]/[slug]/page_client-reference-manifest.js` (or the Next.js build log). Confirm both `/en/tmh-house-1` and `/ru/tmh-house-1` are in the prerendered list.

- [ ] **Step 3: Manually run Lighthouse**

Start the production server:
```bash
npm run start
```

From DevTools → Lighthouse → Mobile → generate a report for `http://localhost:3000/en/tmh-house-1`. Verify:
- Performance ≥ 90
- SEO ≥ 90
- Accessibility ≥ 85
- Best Practices ≥ 85

Repeat for `/ru/tmh-house-1`. Fix regressions (usually missing `alt`, oversized images, or missing `<html lang>`) if any.

- [ ] **Step 4: Verify `hreflang`, canonical, JSON-LD in page source**

```bash
curl -s http://localhost:3000/en/tmh-house-1 | grep -E 'rel="(canonical|alternate)"|application/ld\+json'
```

Expected: all three present.

- [ ] **Step 5: Stop server**

- [ ] **Step 6: No commit — verification only**

---

## Out of scope (V1)

The following are deferred per `docs/superpowers/specs/2026-04-17-direct-booking-funnel-design.md` §8:

- GDPR cookie banner (Plausible is cookieless; revisit if EU traffic materializes)
- Remote photo hosting (Vercel Blob / R2) — migrate when repo gets unwieldy
- Owner-only booking form at `/admin/report`
- WhatsApp Business API integration
- Additional locales (`vi` likely)
- Schema.org lodging enrichment (`checkinTime`, `amenityFeature`, etc.)
- A/B testing
- Google Static Maps tile in `<Location>` (requires API key)

## When you're done

- All tasks checked off.
- `npm test` green.
- `npm run build` green.
- `docs/launch-checklist.md` run once against `/en/tmh-house-1` and `/ru/tmh-house-1` (placeholder content is fine).
- Commit any final cleanup as `chore: final polish before handoff`.
