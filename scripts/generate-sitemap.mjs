// Writes public/sitemap.xml and public/robots.txt before each build: the static routes plus one URL per Sanity project.
// If Sanity can't be reached the build still succeeds, with the static routes only.
import { writeFileSync } from 'node:fs';
import { siteUrl } from './site-url.mjs';

const SITE = siteUrl();
const QUERY = '*[_type == "project"]{ "id": coalesce(legacyId, slug.current, _id), "updated": _updatedAt }';
const API = `https://1g52rupw.apicdn.sanity.io/v2025-01-01/data/query/myprojects?query=${encodeURIComponent(QUERY)}`;

const routes = [
  { loc: '/', priority: '1.0' },
  { loc: '/projects', priority: '0.9' },
  { loc: '/about', priority: '0.8' },
  { loc: '/contact', priority: '0.6' },
];

try {
  const res = await fetch(API, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { result = [] } = await res.json();
  for (const p of result) {
    if (p?.id) routes.push({ loc: `/projects/${encodeURIComponent(p.id)}`, priority: '0.7', lastmod: p.updated?.slice(0, 10) });
  }
  console.log(`sitemap: ${result.length} projects`);
} catch (err) {
  console.warn(`sitemap: Sanity unreachable (${err.message}); writing static routes only`);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${esc(SITE + r.loc)}</loc>${r.lastmod ? `<lastmod>${r.lastmod}</lastmod>` : ''}<priority>${r.priority}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
writeFileSync(new URL('../public/robots.txt', import.meta.url), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
