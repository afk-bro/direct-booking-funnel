import { site } from '@/content/site';

export const locales = site.supportedLocales;
export const defaultLocale = site.defaultLocale;
export type AppLocale = typeof locales[number];

export function isValidLocale(l: string): l is AppLocale {
  return (locales as readonly string[]).includes(l);
}
