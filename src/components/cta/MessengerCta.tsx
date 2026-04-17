'use client';
import { buildMessengerUrl } from '@/lib/cta';
import type { AppLocale } from '@/i18n/config';

type Context = 'hero' | 'room' | 'repeat' | 'sticky' | 'brand';

export function MessengerCta(props: {
  pageId: string;
  property: string;
  context: Context;
  locale: AppLocale;
  className?: string;
  children: React.ReactNode;
}) {
  const href = buildMessengerUrl(props.pageId);

  const onClick = () => {
    try {
      window.plausible?.('CTA Click', {
        props: {
          channel: 'messenger',
          property: props.property,
          context: props.context,
          locale: props.locale,
        },
      });
    } catch {
      /* best-effort */
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={props.className}
      data-cta="messenger"
      data-context={props.context}
    >
      {props.children}
    </a>
  );
}
