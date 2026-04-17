import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { site } from '@/content/site';
import { properties, getPropertyBySlug } from '@/content/properties';
import { locales, isValidLocale, type AppLocale } from '@/i18n/config';
import { Hero } from '@/components/property/Hero';
import { Gallery } from '@/components/property/Gallery';
import { Rooms } from '@/components/property/Rooms';
import { Amenities } from '@/components/property/Amenities';
import { Location } from '@/components/property/Location';
import { TrustSignals } from '@/components/property/TrustSignals';
import { CtaRepeat } from '@/components/property/CtaRepeat';
import { StickyMobileCta } from '@/components/cta/StickyMobileCta';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { buildPropertyJsonLd } from '@/lib/seo/jsonLd';
import { buildPrefill } from '@/lib/prefill';
import { resolveWhatsappNumber } from '@/lib/cta';

export function generateStaticParams() {
  return properties.flatMap((p) => locales.map((locale) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const property = getPropertyBySlug(slug);
  if (!property) return {};
  const name = property.name[locale];
  const description = property.description[locale];
  const hero = property.images[0];

  return {
    title: name,
    description,
    alternates: {
      canonical: `/${locale}/${slug}`,
      languages: {
        en: `/en/${slug}`,
        ru: `/ru/${slug}`,
        'x-default': `/${site.defaultLocale}/${slug}`,
      },
    },
    openGraph: {
      title: name,
      description,
      url: `${site.baseUrl}/${locale}/${slug}`,
      images: hero ? [{ url: hero.src }] : ['/og/default.jpg'],
      locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: name,
      description,
      images: hero ? [hero.src] : ['/og/default.jpg'],
    },
  };
}

export default async function PropertyPage({
  params,
}: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const property = getPropertyBySlug(slug);
  if (!property) notFound();

  const appLocale = locale as AppLocale;
  const t = await getTranslations({ locale });
  const jsonLd = buildPropertyJsonLd(property, appLocale);
  const stickyMessage = buildPrefill((k, v) => t(k, v), 'property', {
    propertyName: property.name[appLocale],
  });
  const stickyNumber = resolveWhatsappNumber(property);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero property={property} locale={appLocale} />
      <Gallery property={property} locale={appLocale} />
      <Rooms property={property} locale={appLocale} />
      <Amenities property={property} locale={appLocale} />
      <Location property={property} locale={appLocale} />
      <TrustSignals property={property} locale={appLocale} />
      <CtaRepeat property={property} locale={appLocale} />
      <StickyMobileCta heroAnchorId="hero">
        <WhatsappCta
          number={stickyNumber}
          message={stickyMessage}
          property={property.slug}
          context="sticky"
          locale={appLocale}
          className="flex items-center justify-center rounded-md bg-green-600 px-4 py-3 text-base font-medium text-white"
        >
          {t('cta.messageOnWhatsapp')}
        </WhatsappCta>
      </StickyMobileCta>
    </>
  );
}
