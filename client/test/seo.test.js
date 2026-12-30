import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { listPages, renderPage, renderSitemap, siteUrl } from '../seo.js';

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const pages = listPages();
const site = 'https://example.com';

test('every page has its own address, title and description', () => {
  assert.equal(pages.length, 3 + 114 + 30);
  for (const key of ['path', 'title', 'description']) assert.equal(new Set(pages.map((p) => p[key])).size, pages.length, key);
});

test('a page carries its own title and canonical address, once', () => {
  const page = pages.find((p) => p.path === '/surah/36');
  const html = renderPage(template, page, pages, site);
  assert.equal(html.match(/<title>/g).length, 1);
  assert.equal(html.match(/name="description"/g).length, 1);
  assert.ok(html.includes(`<title>${page.title}</title>`));
  assert.ok(html.includes('<link rel="canonical" href="https://example.com/surah/36" />'));
});

test('without a site address, tags that need one are left out', () => {
  assert.doesNotMatch(renderPage(template, pages[0], pages, null), /canonical|og:image|null/);
});

test('the home page has readable structured data', () => {
  const html = renderPage(template, pages[0], pages, site);
  assert.equal(JSON.parse(html.match(/ld\+json">(.*?)<\/script>/s)[1]).url, 'https://example.com/');
});

test('the sitemap lists every page', () => {
  assert.equal(renderSitemap(pages, site).match(/<loc>/g).length, pages.length);
});

test('SITE_URL wins over the Vercel domain', () => {
  assert.equal(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'a.vercel.app' }), 'https://a.vercel.app');
  assert.equal(siteUrl({ SITE_URL: 'https://b.com/', VERCEL_PROJECT_PRODUCTION_URL: 'a.vercel.app' }), 'https://b.com');
  assert.equal(siteUrl({}), null);
});
