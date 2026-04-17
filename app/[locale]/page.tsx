import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { site } from '@/content/site';
import { locales, isValidLocale, type AppLocale } from '@/i18n/config';
import { properties } from '@/content/properties';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { buildPrefill } from '@/lib/prefill';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'brand' });
  return {
    title: site.brand,
    description: t('tagline'),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: '/en',
        ru: '/ru',
        'x-default': `/${site.defaultLocale}`,
      },
    },
    openGraph: {
      title: site.brand,
      description: t('tagline'),
      url: `${site.baseUrl}/${locale}`,
      images: ['/og/default.jpg'],
      locale,
      type: 'website',
    },
  };
}

export default async function BrandLanding({
  params,
}: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale });
  const appLocale = locale as AppLocale;
  const brandMessage = buildPrefill((k, v) => t(k, v), 'brand', { brand: site.brand });

  return (
    <>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{site.brand}</h1>
        <p className="mt-3 text-lg text-neutral-600">{t('brand.tagline')}</p>
        <div className="mt-6">
          <WhatsappCta
            number={site.defaultWhatsappNumber}
            message={brandMessage}
            property="_brand"
            context="brand"
            locale={appLocale}
            className="inline-flex items-center justify-center rounded-md bg-green-600 px-5 py-3 text-base font-medium text-white hover:bg-green-700"
          >
            {t('cta.messageOnWhatsapp')}
          </WhatsappCta>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 pb-16">
        <ul className="grid gap-4 md:grid-cols-2">
          {properties.map((p) => {
            const hero = p.images[0];
            return (
              <li key={p.slug}>
                <Link href={`/${locale}/${p.slug}`} className="block overflow-hidden rounded-lg border border-neutral-200 hover:shadow">
                  {hero && (
                    <div className="relative aspect-[16/10] w-full">
                      <Image
                        src={hero.src}
                        alt={hero.alt[appLocale]}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h2 className="text-xl font-semibold">{p.name[appLocale]}</h2>
                    <p className="mt-1 text-sm text-neutral-600">{p.tagline[appLocale]}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
