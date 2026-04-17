import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Amenities({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'amenities' });
  const list = property.amenities[locale];
  if (list.length === 0) return null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      <ul className="grid grid-cols-2 gap-2 text-neutral-800 sm:grid-cols-3">
        {list.map((a) => (
          <li key={a} className="rounded-md border border-neutral-200 px-3 py-2 text-sm">
            {a}
          </li>
        ))}
      </ul>
    </section>
  );
}
