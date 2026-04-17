import { site } from '@/content/site';
import type { Locale, Property } from '@/content/properties/types';
import { resolveWhatsappNumber } from '@/lib/cta';

export type PropertyJsonLd = {
  '@context': 'https://schema.org';
  '@type': 'LodgingBusiness';
  name: string;
  description: string;
  image: string[];
  address: {
    '@type': 'PostalAddress';
    streetAddress: string;
    addressLocality: string;
    addressCountry: string;
  };
  geo: {
    '@type': 'GeoCoordinates';
    latitude: number;
    longitude: number;
  };
  url: string;
  telephone?: string;
  sameAs?: string[];
};

export function buildPropertyJsonLd(property: Property, locale: Locale): PropertyJsonLd {
  const url = `${site.baseUrl}/${locale}/${property.slug}`;
  const sameAs = property.location.googleMapsUrl ? [property.location.googleMapsUrl] : undefined;
  // Match CTA resolution so structured data reflects the same number users will message.
  let telephone: string | undefined;
  try {
    telephone = resolveWhatsappNumber(property);
  } catch {
    telephone = undefined;
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: property.name[locale],
    description: property.description[locale],
    image: property.images.map((i) => `${site.baseUrl}${i.src}`),
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.location.address[locale],
      addressLocality: property.location.city[locale],
      addressCountry: property.location.country[locale],
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: property.location.coords.lat,
      longitude: property.location.coords.lng,
    },
    url,
    telephone,
    sameAs,
  };
}
