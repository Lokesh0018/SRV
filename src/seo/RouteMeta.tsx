import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { PAGE_KEYWORDS } from './keywords';
import { NOT_FOUND_META, PAGES, SITE_URL, absoluteUrl, type RoutePath } from './meta';

/** Find or create a <meta>/<link> in <head> and set one attribute. */
function setHead(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const meta = (key: 'name' | 'property', name: string, content: string) =>
  setHead(
    `meta[${key}="${name}"]`,
    () => {
      const m = document.createElement('meta');
      m.setAttribute(key, name);
      return m;
    },
    'content',
    content,
  );

/**
 * Each page's HTML file arrives with its own head (written at build time
 * from src/seo/meta.ts). Moving between pages inside the app doesn't reload
 * that file, so this keeps the title, description, canonical link and social
 * tags in step with the address, for the tab, bookmarks, shares and crawlers
 * that run JavaScript.
 */
export default function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = (pathname.replace(/\/+$/, '') || '/') as RoutePath;
    const page = PAGES[path];

    if (!page) {
      document.title = NOT_FOUND_META.title;
      meta('name', 'description', NOT_FOUND_META.description);
      meta('name', 'robots', 'noindex, follow');
      document.head.querySelector('link[rel="canonical"]')?.remove();
      return;
    }

    const url = absoluteUrl(path);
    const image = `${SITE_URL}${page.ogImage}`;
    document.title = page.title;
    meta('name', 'description', page.description);
    meta('name', 'keywords', PAGE_KEYWORDS[path].join(', '));
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1');
    setHead('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url);
    meta('property', 'og:url', url);
    meta('property', 'og:title', page.title);
    meta('property', 'og:description', page.description);
    meta('property', 'og:image', image);
    meta('property', 'og:image:alt', page.ogImageAlt);
    meta('name', 'twitter:title', page.title);
    meta('name', 'twitter:description', page.description);
    meta('name', 'twitter:image', image);
    meta('name', 'twitter:image:alt', page.ogImageAlt);
    // The JSON-LD in the head describes the page the visitor first loaded;
    // drop it after an in-app move so it never describes the wrong page.
    // (Crawlers load every address fresh and always get the right one.)
    if (document.documentElement.dataset.srvPath && document.documentElement.dataset.srvPath !== path) {
      document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
    }
    document.documentElement.dataset.srvPath = path;
  }, [pathname]);

  return null;
}
