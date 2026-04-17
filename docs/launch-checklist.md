# Launch checklist (per property)

Run every item before pointing the GBP website URL at the property page.

- [ ] `/en/<slug>` loads; all 7 content sections render; no console errors.
- [ ] `/ru/<slug>` loads; all 7 content sections render; no console errors.
- [ ] Hero WhatsApp CTA → opens WhatsApp with pre-filled message containing the property name.
- [ ] Room CTA → opens WhatsApp with pre-filled message containing the **room** name and property name.
- [ ] Language toggle on a property page stays on the same property (EN ↔ RU).
- [ ] Sticky mobile CTA appears on scroll; hides when the hero CTA is in view. Test on a real phone or DevTools mobile viewport.
- [ ] Unsupported locale (`/de/<slug>`) returns 404.
- [ ] Lighthouse mobile scores: Performance ≥ 90, SEO ≥ 90, Accessibility ≥ 85, Best Practices ≥ 85.
- [ ] Page source for both locales contains:
  - `<link rel="canonical" href="…/<locale>/<slug>">`
  - `<link rel="alternate" hreflang="en" …>`, `hreflang="ru" …>`, `hreflang="x-default" …>`
  - `<script type="application/ld+json">` with `@type: LodgingBusiness` (or the agreed subtype)
- [ ] Sitemap at `/sitemap.xml` contains both locale URLs for this property.
- [ ] CTA click fires a Plausible `CTA Click` event — verify in DevTools → Network tab (`plausible.io/api/event`) or the Plausible realtime dashboard.
- [ ] Owner has confirmed the WA Business greeting + quick replies are configured.
- [ ] A test message sent by the launch operator actually reaches the owner's WA Business inbox.
- [ ] GBP website URL points to `https://tmhhouse.com/en/<slug>?utm_source=google_maps&utm_medium=gbp&utm_campaign=<slug>`.
- [ ] `docs/owner-setup.md` updated with anything learned.
