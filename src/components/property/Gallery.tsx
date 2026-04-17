import { getTranslations } from 'next-intl/server';
import { ImageViewer } from '@/components/ui/ImageViewer';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Gallery({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'gallery' });
  const images = property.images.slice(1).map((i) => ({ src: i.src, alt: i.alt[locale] }));
  if (images.length === 0) return null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      <ImageViewer images={images} />
    </section>
  );
}
