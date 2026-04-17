'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales, type AppLocale } from '@/i18n/config';

export function LanguageToggle({ current }: { current: AppLocale }) {
  const pathname = usePathname() ?? '/';
  const other = locales.find((l) => l !== current) ?? current;
  // Replace the first /<locale> segment with the other locale.
  const nextPath = pathname.replace(/^\/(en|ru)(?=\/|$)/, `/${other}`);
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
