import type { Property } from './types';

export const tmhHouse1: Property = {
  slug: 'tmh-house-1',
  name: {
    en: 'TMH House 1',
    ru: 'ТМХ Хаус 1',
  },
  tagline: {
    en: 'Modern apartment in the heart of the city',
    ru: 'Современные апартаменты в сердце города',
  },
  description: {
    en:
      'TMH House 1 is a modern, fully-equipped apartment located a short walk from the main attractions. ' +
      'Enjoy high-speed Wi-Fi, a quiet bedroom, a fully-equipped kitchen, and a balcony overlooking the street. ' +
      'Ideal for short stays, remote work, or family visits. Message us on WhatsApp to check availability.',
    ru:
      'ТМХ Хаус 1 — это современная полностью оборудованная квартира в нескольких минутах ходьбы от главных ' +
      'достопримечательностей. Быстрый Wi-Fi, тихая спальня, кухня с полным набором техники и балкон с видом на улицу. ' +
      'Подходит для коротких поездок, удалённой работы и семейного отдыха. Напишите нам в WhatsApp, чтобы узнать о наличии.',
  },
  location: {
    address: { en: '123 Example Street', ru: '123 Примерная улица' },
    city: { en: 'Hanoi', ru: 'Ханой' },
    country: { en: 'Vietnam', ru: 'Вьетнам' },
    coords: { lat: 21.0285, lng: 105.8542 },
    googleMapsUrl: 'https://maps.google.com/?cid=PLACEHOLDER',
  },
  contact: {
    // intentionally empty; falls back to site.defaultWhatsappNumber
  },
  amenities: {
    en: ['Free Wi-Fi', 'Air conditioning', 'Fully equipped kitchen', 'Washing machine', 'Balcony'],
    ru: ['Бесплатный Wi-Fi', 'Кондиционер', 'Кухня со всем оборудованием', 'Стиральная машина', 'Балкон'],
  },
  rooms: [
    {
      id: 'deluxe',
      name: { en: 'Deluxe Apartment', ru: 'Делюкс-апартаменты' },
      price: { amount: 1200000, currency: 'VND', per: 'night' },
      features: {
        en: ['Sleeps 2', 'King bed', 'City view'],
        ru: ['2 гостя', 'Большая кровать', 'Вид на город'],
      },
      images: [
        { src: '/properties/_placeholder/room-1.jpg', alt: { en: 'Room 1 bed', ru: 'Кровать в номере 1' } },
      ],
    },
  ],
  images: [
    { src: '/properties/_placeholder/hero.jpg', alt: { en: 'TMH House 1 exterior', ru: 'Вид ТМХ Хаус 1 снаружи' } },
    { src: '/properties/_placeholder/gallery-1.jpg', alt: { en: 'Living area', ru: 'Гостиная' } },
    { src: '/properties/_placeholder/gallery-2.jpg', alt: { en: 'Kitchen', ru: 'Кухня' } },
  ],
  trustSignals: {},
};
