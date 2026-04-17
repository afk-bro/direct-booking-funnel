import type { Locale } from '@/content/properties/types';
import type { Money } from '@/content/properties/types';

export function formatMoney(money: Money, locale: Locale): string {
  const grouping = new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'en-US', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
    useGrouping: true,
  }).format(money.amount);
  // Russian NumberFormat uses U+00A0 (NO-BREAK SPACE) between groups.
  // Modern Node (>=20) may emit U+202F (NARROW NO-BREAK SPACE); normalize to U+00A0.
  return `${grouping.replace(/\u202F/g, '\u00A0')} ${money.currency}`;
}
