export const site = {
  brand: 'TMH House',
  defaultWhatsappNumber: '+84900000000',
  defaultCurrency: 'VND',
  domain: 'tmhhouse.com',
  baseUrl: 'https://tmhhouse.com',
  supportedLocales: ['en', 'ru'],
  defaultLocale: 'en',
} as const;

export type SupportedLocale = typeof site.supportedLocales[number];
