import { getTranslations } from 'next-intl/server';
import { RoomCard } from './RoomCard';
import type { AppLocale } from '@/i18n/config';
import type { Property } from '@/content/properties/types';

export async function Rooms({ property, locale }: { property: Property; locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'rooms' });
  if (property.rooms.length === 0) return null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-semibold">{t('sectionTitle')}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {property.rooms.map((room) => (
          <RoomCard key={room.id} property={property} room={room} locale={locale} />
        ))}
      </div>
    </section>
  );
}
