import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function TrustSignals({ property, locale }: { property: Property; locale: AppLocale }) {
  const { googleReviewsUrl, testimonials } = property.trustSignals;
  const hasContent = Boolean(googleReviewsUrl) || (testimonials && testimonials.length > 0);
  if (!hasContent) return null;

  const t = await getTranslations({ locale, namespace: 'trust' });
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      {googleReviewsUrl && (
        <a
          href={googleReviewsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-md border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-50"
        >
          {t('googleReviews')}
        </a>
      )}
      {testimonials && testimonials.length > 0 && (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {testimonials.map((x) => (
            <blockquote key={x.author} className="rounded-md border border-neutral-200 p-4">
              <p className="text-neutral-800">&ldquo;{x.quote[locale]}&rdquo;</p>
              <footer className="mt-2 text-sm text-neutral-500">— {x.author}</footer>
            </blockquote>
          ))}
        </div>
      )}
    </section>
  );
}
