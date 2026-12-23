// The site's public address, used at build time for canonical and preview tags, robots.txt and the sitemap.
// VITE_SITE_URL wins; on Vercel, the project's production domain is the fallback.
import { loadEnv } from 'vite';

export const siteUrl = (mode = 'production') => {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL || (vercel ? `https://${vercel}` : 'https://davidlepighe.com');
  return url.trim().replace(/\/$/, '');
};
