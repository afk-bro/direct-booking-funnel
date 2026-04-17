import { describe, it, expect } from 'vitest';
import { formatMoney } from '@/lib/money';

describe('formatMoney', () => {
  it('formats VND in English with comma grouping and no decimals', () => {
    expect(
      formatMoney({ amount: 1200000, currency: 'VND', per: 'night' }, 'en')
    ).toBe('1,200,000 VND');
  });

  it('formats VND in Russian with no-break-space grouping and no decimals', () => {
    // Modern Node's Intl emits U+202F (NARROW NO-BREAK SPACE) for ru-RU grouping;
    // formatMoney normalizes that to U+00A0 (NO-BREAK SPACE) for stable markup.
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
