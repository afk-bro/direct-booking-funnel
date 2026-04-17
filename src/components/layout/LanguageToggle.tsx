'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, type AppLocale } from '@/i18n/config';

const localePrefix = new RegExp(`^/(?:${locales.join('|')})(?=/|$)`);

export function LanguageToggle({ current }: { current: AppLocale }) {
  const pathname = usePathname() ?? '/';
  const other = locales.find((l) => l !== current) ?? current;
  const nextPath = pathname.replace(localePrefix, `/${other}`);
  return (
    <Link
      href={nextPath}
      className="rounded-md border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-50"
      aria-label={`Switch language to ${other.toUpperCase()}`}
    >
      {other.toUpperCase()}
    </Link>
  );
}
