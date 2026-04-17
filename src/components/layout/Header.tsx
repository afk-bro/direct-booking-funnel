import Link from 'next/link';
import { site } from '@/content/site';
import { LanguageToggle } from './LanguageToggle';
import type { AppLocale } from '@/i18n/config';

export function Header({ locale }: { locale: AppLocale }) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-sm border-b border-neutral-200">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href={`/${locale}`} className="text-lg font-semibold tracking-tight">
          {site.brand}
        </Link>
        <LanguageToggle current={locale} />
      </div>
    </header>
  );
}
