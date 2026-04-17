import { getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/config';

export async function Footer({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  return (
    <footer className="mt-16 border-t border-neutral-200 py-8">
      <div className="mx-auto max-w-5xl px-4 text-sm text-neutral-600">
        {t('legal', { year: String(new Date().getFullYear()) })}
      </div>
    </footer>
  );
}
