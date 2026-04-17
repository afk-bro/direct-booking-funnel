# PRD: Direct Booking Funnel for Apartments (Google Maps → Messaging)

## 1. Overview

Build a lightweight direct booking funnel system for apartment/hotel properties that:
- Increases visibility via Google Maps  
- Converts traffic via a simple landing page  
- Captures and responds to leads via messaging (WhatsApp / Messenger)

The system is intentionally low-complexity, fast to deploy, and repeatable across properties.

---

## 2. Problem Statement

Property owners currently:
- Depend heavily on OTA platforms (Booking.com, Agoda)
- Pay 15–20% commission per booking  
- Have weak or non-existent Google Maps presence  
- Lose potential direct bookings due to poor listings and slow responses  

---

## 3. Goals

### Primary Goals
- Increase direct booking inquiries
- Reduce reliance on OTA platforms
- Improve conversion rate (Maps → message → booking)

### Secondary Goals
- Create a repeatable system
- Enable future automation (n8n / Make)

---

## 4. Non-Goals (V1)

- No full booking engine
- No OTA integrations
- No user accounts/authentication
- No complex backend

---

## 5. Target Users

### Guests
- Tourists searching on mobile
- Prefer messaging over forms
- Russian/English speakers

### Owners
- Small hotel/apartment owners
- Limited technical knowledge
- Want more direct bookings

---

## 6. System Architecture (V1)

- Google Maps Listing (entry point)
- Landing Page (Next.js, Vercel)
- Messaging (WhatsApp / Messenger)
- Optional automation (future)

---

## 7. Core User Flow

### Discovery
User searches → finds listing → clicks site/message

### Conversion
User lands → views content → clicks CTA

### Messaging
User messages → auto-reply → owner responds → booking confirmed

---

## 8. Features

### Google Maps Setup
- Optimize listing
- Add photos, description, category
- Add website + messaging links

---

### Landing Page Sections
- Hero + CTA
- Photo gallery
- Room options + pricing
- Location
- Amenities
- CTA repeat
- Trust signals

---

### Messaging Integration

WhatsApp:
https://wa.me/<number>?text=<message>

Messenger:
https://m.me/<page_id>

---

### Auto Reply Example

Hi! Thanks for messaging 🙌  
We have rooms available.  

Please send:
- Check-in date  
- Check-out date  
- Number of guests  

---

## 9. Data Model

```ts
type Property = {
  id: string
  name: string
  description: string
  location: string
  whatsappNumber: string
  messengerLink?: string
  rooms: Room[]
  images: string[]
}

type Room = {
  name: string
  price: string
  features: string[]
}
```

---

## 10. Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Vercel hosting

---

## 11. UX Requirements

- Mobile-first
- Clear CTA above fold
- Max 2 clicks to message
- No forms

---

## 12. Success Metrics

- Number of messages
- Booking conversion rate
- Click-through from Maps

---

## 13. Rollout Plan

### Phase 1
- One property
- Validate results

### Phase 2
- Expand to multiple properties

### Phase 3
- Add automation + tracking

---

## 14. Risks

- Language barriers
- Slow owner response
- Low initial traffic

---

## 15. Definition of Done

- Listing live
- Page deployed
- Messaging works
- Test flow successful

---

## 16. Future Enhancements

- Booking calendar
- Payments
- Multi-language
- CRM
- AI auto-responder

---

## 17. Key Principle

Optimize for speed, simplicity, and conversion.
