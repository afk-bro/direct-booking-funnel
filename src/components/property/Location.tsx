import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Location({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'location' });
  const { address, city, country, coords, googleMapsUrl } = property.location;

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="rounded-md border border-neutral-200 p-4 text-sm">
          <p className="font-medium">{t('addressLabel')}</p>
          <p className="mt-1">{address[locale]}</p>
          <p>{city[locale]}, {country[locale]}</p>
          <p className="mt-1 text-neutral-500">
            {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
          </p>
        </div>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50"
        >
          {t('openInMaps')}
        </a>
      </div>
    </section>
  );
}
