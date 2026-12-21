/*
 * Search and sharing metadata for every route: one source for the build
 * (src/seo/build.ts writes each page's HTML head, sitemap.xml, robots.txt and
 * llms.txt from it) and for the app (RouteMeta keeps the head in step when
 * visitors move between pages without a reload).
 *
 * Titles stay under ~60 characters and descriptions under ~160 so search
 * results show them whole. Each names the place (Visakhapatnam) because that
 * is how people search for a local firm.
 */

/** The live site. No trailing slash. */
export const SITE_URL = 'https://www.srvassociate.com';
export const SITE_NAME = 'SRV Associates';

export type RoutePath = '/' | '/about' | '/services' | '/gallery' | '/contact';

export type PageMeta = {
  title: string;
  description: string;
  /** Social preview image, 1200 x 630, under public/ */
  ogImage: string;
  ogImageAlt: string;
  /** For the sitemap: how much this page matters relative to the others */
  priority: number;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  /** Name in breadcrumbs and llms.txt */
  label: string;
};

export const PAGES: Record<RoutePath, PageMeta> = {
  '/': {
    title: 'SRV Associates: Structural Engineers & Builders in Vizag',
    description:
      'Structural design, architecture, construction, interiors, surveys and Vastu consultancy in Visakhapatnam. Licensed structural engineer. Free first consultation.',
    ogImage: '/media/og/home.jpg',
    ogImageAlt: 'A contemporary concrete and glass home around a courtyard tree',
    priority: 1,
    changefreq: 'monthly',
    label: 'Home',
  },
  '/services': {
    title: 'Construction & Design Services in Vizag | SRV Associates',
    description:
      'Eleven services under one roof: construction, structural design, architecture, interiors, 3D walkthroughs, landscaping, surveys, elevations and Vastu in Vizag.',
    ogImage: '/media/og/services.jpg',
    ogImageAlt: 'Masons laying brick walls on a concrete frame on an SRV Associates site',
    priority: 0.9,
    changefreq: 'monthly',
    label: 'Services',
  },
  '/about': {
    title: 'About SRV Associates | Licensed Structural Engineer, Vizag',
    description:
      'Founded and led by P. Narasimha Murthy, M.Tech (Structures), a licensed structural engineer with over 20 years of experience in Visakhapatnam.',
    ogImage: '/media/og/about.jpg',
    ogImageAlt: 'Two engineers reviewing a drawing on site with the Visakhapatnam coastline behind',
    priority: 0.8,
    changefreq: 'yearly',
    label: 'About',
  },
  '/gallery': {
    title: 'Project Gallery: Elevations & 3D Designs | SRV Associates',
    description:
      'Elevations, 3D visualisations, working drawings and site photos of homes, villas and apartments designed and built by SRV Associates in Visakhapatnam.',
    ogImage: '/media/og/gallery.jpg',
    ogImageAlt: 'A contemporary two-storey duplex elevation designed by SRV Associates',
    priority: 0.7,
    changefreq: 'monthly',
    label: 'Gallery',
  },
  '/contact': {
    title: 'Contact SRV Associates | Free Consultation in Visakhapatnam',
    description:
      'Call +91 95736 60701 or visit our office in Arilova, Visakhapatnam. Open every day, 9 AM to 7 PM. The first consultation is free.',
    ogImage: '/media/og/contact.jpg',
    ogImageAlt: 'A surveying instrument set up on a construction site',
    priority: 0.8,
    changefreq: 'yearly',
    label: 'Contact',
  },
};

export const ROUTES = Object.keys(PAGES) as RoutePath[];

/** Head tags for an address that isn't one of the pages (the 404 page). */
export const NOT_FOUND_META = {
  title: 'Page not found | SRV Associates',
  description: 'This page does not exist. Visit the SRV Associates home page, services or contact page.',
};

export const absoluteUrl = (path: string) => `${SITE_URL}${path === '/' ? '/' : path}`;
