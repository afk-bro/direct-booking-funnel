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
