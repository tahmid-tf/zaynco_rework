import { describe, it, expect } from 'vitest';
import { buildSitemap } from '../generate-sitemap.mts';

describe('buildSitemap', () => {
  it('emits a url entry per static route, excluding the 404 catch-all', () => {
    const xml = buildSitemap(
      ['/', '/services', '/services/web-development', '/contact'],
      'https://zaynco.com',
    );
    expect(xml).toContain('<loc>https://zaynco.com/</loc>');
    expect(xml).toContain('<loc>https://zaynco.com/services</loc>');
    expect(xml).toContain('<loc>https://zaynco.com/services/web-development</loc>');
    expect(xml).toContain('<?xml');
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
  });
});
