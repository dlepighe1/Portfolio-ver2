import { useEffect, type FC } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE } from '../lib/site';

interface SeoProps {
  /** Page name; the site name is appended. Omit on the home page. */
  title?: string;
  description?: string;
  /** Absolute or root-relative image for link previews. */
  image?: string;
  /** Keep this page out of search results (404s, missing projects). */
  noindex?: boolean;
}

/*
 * Updates the tags index.html already ships (title, description, canonical, Open Graph, Twitter) for the
 * current route, rather than adding new ones: index.html keeps good defaults for crawlers that don't run JS,
 * and updating in place avoids two competing <title>/<meta> elements.
 */
const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
};

const setCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
};

const Seo: FC<SeoProps> = ({ title, description = SITE.description, image, noindex }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE.name}` : SITE.title;
    const url = `${SITE.url}${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`;
    const img = image ? (image.startsWith('http') ? image : `${SITE.url}${image}`) : `${SITE.url}/og.jpg`;

    document.title = fullTitle;
    setMeta('name', 'robots', noindex ? 'noindex' : 'index, follow');
    setMeta('name', 'description', description);
    setCanonical(url);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', img);
  }, [title, description, image, noindex, pathname]);

  return null;
};

export default Seo;
