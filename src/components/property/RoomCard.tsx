import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { WhatsappCta } from '@/components/cta/WhatsappCta';
import { resolveWhatsappNumber } from '@/lib/cta';
import { formatMoney } from '@/lib/money';
import { buildPrefill } from '@/lib/prefill';
import type { AppLocale } from '@/i18n/config';
import type { Property, Room } from '@/content/properties/types';

export async function RoomCard({
  property,
  room,
  locale,
}: {
  property: Property;
  room: Room;
  locale: AppLocale;
}) {
  const t = await getTranslations({ locale });
  const img = room.images[0];
  const number = resolveWhatsappNumber(property);
  const message = buildPrefill((k, v) => t(k, v), 'room', {
    roomName: room.name[locale],
    propertyName: property.name[locale],
  });
  const priceSuffix = room.price.per === 'night' ? t('rooms.perNight') : t('rooms.perStay');

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-neutral-200">
      {img && (
        <div className="relative aspect-[16/10] w-full">
          <Image src={img.src} alt={img.alt[locale]} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="text-lg font-semibold">{room.name[locale]}</h3>
        <p className="text-neutral-700">
          <span className="text-neutral-500">{t('rooms.fromLabel')} </span>
          <span className="font-semibold">{formatMoney(room.price, locale)}</span>
          <span className="text-neutral-500">{priceSuffix}</span>
        </p>
        <ul className="list-disc pl-5 text-sm text-neutral-700">
          {room.features[locale].map((f) => <li key={f}>{f}</li>)}
        </ul>
        <div className="mt-auto">
          <WhatsappCta
            number={number}
            message={message}
            property={property.slug}
            context="room"
            locale={locale}
            room={room.id}
            className="inline-flex items-center justify-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            {t('cta.messageOnWhatsapp')}
          </WhatsappCta>
        </div>
      </div>
    </article>
  );
}
