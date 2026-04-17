'use client';
import { buildWhatsappUrl } from '@/lib/cta';
import type { AppLocale } from '@/i18n/config';

declare global {
  interface Window {
    plausible?: (event: string, opts?: { props?: Record<string, unknown> }) => void;
  }
}

type Context = 'hero' | 'room' | 'repeat' | 'sticky' | 'brand';

export function WhatsappCta(props: {
  number: string;
  message: string;
  property: string;
  context: Context;
  locale: AppLocale;
  room?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const href = buildWhatsappUrl({ number: props.number, message: props.message });

  const onClick = () => {
    try {
      window.plausible?.('CTA Click', {
        props: {
          channel: 'whatsapp',
          property: props.property,
          context: props.context,
          locale: props.locale,
          room: props.room,
        },
      });
    } catch {
      // tracking is best-effort; never block the click
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={props.className}
      data-cta="whatsapp"
      data-context={props.context}
    >
      {props.children}
    </a>
  );
}
