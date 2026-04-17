import { site } from '@/content/site';
import type { Property } from '@/content/properties/types';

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
