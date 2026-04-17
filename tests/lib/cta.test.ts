import { describe, it, expect } from 'vitest';
import {
  normalizeWhatsappNumber,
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
