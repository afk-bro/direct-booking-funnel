import { describe, it, expect } from 'vitest';
import sitemap from '@/../app/sitemap';

describe('sitemap', () => {
  it('includes brand landing for every locale', async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain('https://tmhhouse.com/en');
    expect(urls).toContain('https://tmhhouse.com/ru');
  });

  it('includes every property × locale', async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain('https://tmhhouse.com/en/tmh-house-1');
    expect(urls).toContain('https://tmhhouse.com/ru/tmh-house-1');
  });
});
