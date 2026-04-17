import { pathToFileURL } from 'node:url';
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

function checkLocalizedStringArray(
  path: string,
  field: Localized<string[]> | undefined,
  errors: string[]
): void {
  if (!field) {
    errors.push(`${path}: missing entirely`);
    return;
  }
  for (const locale of site.supportedLocales) {
    const arr = field[locale as Locale];
    if (!Array.isArray(arr) || arr.length === 0) {
      errors.push(`${path}.${locale}: must be a non-empty array`);
      continue;
    }
    arr.forEach((entry, i) => {
      if (missing(entry)) {
        errors.push(`${path}.${locale}[${i}]: missing or empty`);
      }
    });
  }
}

export function validateProperties(properties: readonly Property[]): string[] {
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

    checkLocalizedStringArray(`${base}.amenities`, p.amenities, errors);

    for (const [ri, room] of (p.rooms ?? []).entries()) {
      checkLocalizedString(`${base}.rooms[${ri}].name`, room.name, errors);
      checkLocalizedStringArray(`${base}.rooms[${ri}].features`, room.features, errors);
      if (typeof room.price?.amount !== 'number') {
        errors.push(`${base}.rooms[${ri}].price.amount: must be a number`);
      }
    }

    for (const [ti, testimonial] of (p.trustSignals?.testimonials ?? []).entries()) {
      checkLocalizedString(
        `${base}.trustSignals.testimonials[${ti}].quote`,
        testimonial.quote,
        errors
      );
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

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  run();
}
