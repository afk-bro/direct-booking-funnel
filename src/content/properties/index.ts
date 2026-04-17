import { tmhHouse1 } from './tmh-house-1';
import type { Property } from './types';

export const properties: readonly Property[] = [
  tmhHouse1,
];

export function getPropertyBySlug(slug: string): Property | undefined {
  return properties.find((p) => p.slug === slug);
}
