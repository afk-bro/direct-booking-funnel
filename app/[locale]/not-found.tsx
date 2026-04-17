import { getTranslations } from 'next-intl/server';

export default async function LocaleNotFound() {
  const t = await getTranslations('errors');
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">{t('notFoundTitle')}</h1>
      <p className="mt-3 text-neutral-600">{t('notFoundBody')}</p>
    </div>
  );
}
