import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { properties } from '@/content/properties';
import { locales } from '@/i18n/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const brand = locales.map((locale) => ({
    url: `${site.baseUrl}/${locale}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));
  const props = properties.flatMap((p) =>
    locales.map((locale) => ({
      url: `${site.baseUrl}/${locale}/${p.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 1.0,
    }))
  );
  return [...brand, ...props];
}
