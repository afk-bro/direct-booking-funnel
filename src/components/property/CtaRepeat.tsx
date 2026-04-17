import { getTranslations } from 'next-intl/server';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { resolveWhatsappNumber } from '@/lib/cta';
import { buildPrefill } from '@/lib/prefill';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function CtaRepeat({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale });
  const number = resolveWhatsappNumber(property);
  const message = buildPrefill((k, v) => t(k, v), 'property', {
    propertyName: property.name[locale],
  });
  return (
    <section className="bg-neutral-50 py-12">
      <div className="mx-auto max-w-5xl px-4 text-center">
        <h2 className="mb-4 text-2xl font-semibold">{property.name[locale]}</h2>
        <p className="mb-6 text-neutral-600">{property.tagline[locale]}</p>
        <WhatsappCta
          number={number}
          message={message}
          property={property.slug}
          context="repeat"
          locale={locale}
          className="inline-flex items-center justify-center rounded-md bg-green-600 px-5 py-3 text-base font-medium text-white hover:bg-green-700"
        >
          {t('cta.messageOnWhatsapp')}
        </WhatsappCta>
      </div>
    </section>
  );
}
