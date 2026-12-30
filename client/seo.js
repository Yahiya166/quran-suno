// Build step: gives every page its own HTML file with a title, description and
// sharing preview, so search engines and chat apps can read them without running the app.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { plainArabic } from './src/lib/search.js';
import { strings } from './src/lib/strings.js';

const t = strings.en;
const readData = (file) => JSON.parse(readFileSync(new URL(`../server/data/${file}`, import.meta.url)));
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Vercel sets its production domain during the build; SITE_URL overrides it.
export function siteUrl(env = process.env) {
  const address = env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`);
  return address ? new URL(address).origin : null;
}

export function listPages() {
  const surahs = readData('surahs.json');
  const siparahs = readData('siparahs.json').pakistan;
  return [
    { path: '/', ...t.meta.home },
    { path: '/hidayat', ...t.meta.hidayat },
    { path: '/journey', ...t.meta.journey },
    ...surahs.map((s) => ({ path: `/surah/${s.number}`, ...t.meta.surah(s, plainArabic(s.arabicName)) })),
    ...siparahs.map(({ number }) => ({ path: `/siparah/${number}`, ...t.meta.siparah(number) })),
  ];
}

function headTags({ path, title, description }, site) {
  const tags = [
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${escape(t.appName)}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    '<meta property="og:locale" content="en_US" />',
    '<meta property="og:locale:alternate" content="ur_PK" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ];
  // These only work as full addresses.
  if (site) {
    tags.push(
      `<link rel="canonical" href="${site}${path}" />`,
      `<meta property="og:url" content="${site}${path}" />`,
      `<meta property="og:image" content="${site}/og.png" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      `<meta property="og:image:alt" content="${escape(t.headline)}" />`,
    );
  }
  if (site && path === '/') {
    const app = {
      '@context': 'https://schema.org',
      '@type': ['WebSite', 'WebApplication'],
      name: t.appName,
      alternateName: strings.ur.appName,
      url: `${site}/`,
      description,
      image: `${site}/og.png`,
      inLanguage: ['en', 'ur'],
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any',
      featureList: t.meta.features,
    };
    tags.push(`<script type="application/ld+json">${JSON.stringify(app).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.map((tag) => `    ${tag}\n`).join('');
}

export function renderPage(template, page, pages, site) {
  const links = page.path === '/' ? pages.slice(1).map((p) => `<li><a href="${p.path}">${escape(p.title)}</a></li>`) : [];
  const summary = `<h1>${escape(page.title)}</h1><p>${escape(page.description)}</p>${links.length ? `<ul>${links.join('')}</ul>` : ''}`;
  return template
    .replace(/<title>.*?<\/title>/s, () => `<title>${escape(page.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escape(page.description)}" />`)
    .replace('</head>', () => `${headTags(page, site)}  </head>`)
    .replace('<div id="root"></div>', (root) => `${root}\n    <noscript>${summary}</noscript>`);
}

export const renderSitemap = (pages, site) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${site}${p.path}</loc></url>\n`)
    .join('')}</urlset>\n`;

export function seo() {
  return {
    name: 'seo-pages',
    apply: 'build',
    writeBundle({ dir }) {
      const site = siteUrl();
      if (!site) this.warn('SITE_URL is not set: leaving out the sitemap, canonical addresses and preview image.');
      const template = readFileSync(join(dir, 'index.html'), 'utf8');
      const pages = listPages();
      for (const page of pages) {
        const file = join(dir, page.path, 'index.html');
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, renderPage(template, page, pages, site));
      }
      writeFileSync(join(dir, 'robots.txt'), `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`);
      if (site) writeFileSync(join(dir, 'sitemap.xml'), renderSitemap(pages, site));
    },
  };
}
