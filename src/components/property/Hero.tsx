import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { buildPrefill } from '@/lib/prefill';
import { resolveWhatsappNumber } from '@/lib/cta';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Hero({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale });
  const hero = property.images[0];
  if (!hero) throw new Error(`Property "${property.slug}" has no images — should have been caught by content validator`);

  const message = buildPrefill((k, v) => t(k, v), 'property', {
    propertyName: property.name[locale],
  });
  const number = resolveWhatsappNumber(property);

  return (
    <section id="hero" className="relative">
      <div className="relative h-[60vh] min-h-[380px] w-full overflow-hidden">
        <Image
          src={hero.src}
          alt={hero.alt[locale]}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/30 to-black/60" />
      </div>
      <div className="relative -mt-32 mx-auto max-w-3xl px-4 pb-8 text-white">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {property.name[locale]}
        </h1>
        <p className="mt-3 text-lg text-white/90">{property.tagline[locale]}</p>
        <div className="mt-6">
          <WhatsappCta
            number={number}
            message={message}
            property={property.slug}
            context="hero"
            locale={locale}
            className="inline-flex items-center justify-center rounded-md bg-green-600 px-5 py-3 text-base font-medium text-white hover:bg-green-700"
          >
            {t('hero.bookCta')}
          </WhatsappCta>
        </div>
      </div>
    </section>
  );
}
