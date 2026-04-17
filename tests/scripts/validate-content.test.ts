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

  it('flags empty amenities per locale', () => {
    const p = valid({ amenities: { en: ['Wifi'], ru: [] } });
    const errors = validateProperties([p]);
    expect(errors.some((e) => /amenities.*ru/.test(e))).toBe(true);
  });

  it('flags empty room features per locale', () => {
    const p = valid({
      rooms: [
        {
          id: 'r1',
          name: { en: 'R', ru: 'К' },
          price: { amount: 100, currency: 'VND', per: 'night' },
          features: { en: ['King bed'], ru: [] },
          images: [],
        },
      ],
    });
    const errors = validateProperties([p]);
    expect(errors.some((e) => /rooms\[0\].features.*ru/.test(e))).toBe(true);
  });

  it('flags missing testimonial quote per locale', () => {
    const p = valid({
      trustSignals: {
        testimonials: [
          // @ts-expect-error — intentional: missing ru
          { quote: { en: 'Loved it' }, author: 'Guest' },
        ],
      },
    });
    const errors = validateProperties([p]);
    expect(errors.some((e) => /testimonials\[0\].quote.*ru/.test(e))).toBe(true);
  });
});
