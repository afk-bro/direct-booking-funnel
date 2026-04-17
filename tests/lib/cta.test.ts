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
