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
