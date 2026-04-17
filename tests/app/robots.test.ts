import { describe, it, expect } from 'vitest';
import robots from '@/../app/robots';

describe('robots', () => {
  it('allows all and references sitemap', () => {
    const r = robots();
    expect(r.rules).toEqual([{ userAgent: '*', allow: '/' }]);
    expect(r.sitemap).toBe('https://tmhhouse.com/sitemap.xml');
  });
});
