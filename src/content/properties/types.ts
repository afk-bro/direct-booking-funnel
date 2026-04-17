import { site, type SupportedLocale } from '../site';

export type Locale = SupportedLocale;
export type Localized<T> = Record<Locale, T>;

export type Currency = 'VND' | 'USD' | 'EUR' | 'THB' | 'RUB';

export type Money = {
  amount: number;
  currency: Currency;
  per: 'night' | 'stay';
};

export type PropertyImage = {
  src: string;
  alt: Localized<string>;
};

export type Room = {
  id: string;
  name: Localized<string>;
  price: Money;
  features: Localized<string[]>;
  images: PropertyImage[];
};

export type Testimonial = {
  quote: Localized<string>;
  author: string;
};

export type Property = {
  slug: string;
  name: Localized<string>;
  tagline: Localized<string>;
  description: Localized<string>;
  location: {
    address: Localized<string>;
    city: Localized<string>;
    country: Localized<string>;
    coords: { lat: number; lng: number };
    googleMapsUrl: string;
  };
  contact: {
    whatsappNumber?: string;
    messengerPageId?: string;
  };
  amenities: Localized<string[]>;
  rooms: Room[];
  images: PropertyImage[];
  trustSignals: {
    googleReviewsUrl?: string;
    testimonials?: Testimonial[];
  };
};

export { site };
