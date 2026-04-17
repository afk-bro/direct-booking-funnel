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
