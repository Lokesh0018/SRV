/*
 * Search phrases the site targets: how people in and around Visakhapatnam
 * look for a firm like SRV Associates ("structural engineer in Vizag",
 * "house construction in Visakhapatnam" ...). Both spellings of the city are
 * used because people search with both.
 *
 * Where they are used:
 *   - <meta name="keywords"> on each page (Google ignores this tag; Bing and
 *     smaller engines read it, so each list stays short and specific)
 *   - schema.org JSON-LD: WebPage.keywords, the business's keywords, and each
 *     Service's alternateName, which tells search and answer engines the
 *     everyday names for a service ("land survey" for "Survey Works")
 *   - llms.txt, next to each service
 *
 * Rankings come from the same phrases appearing in titles, descriptions
 * (src/seo/meta.ts) and the visible copy, which is where they also appear.
 * Don't repeat them more: search engines treat stuffing as spam.
 */
import type { RoutePath } from './meta.ts';

/**
 * The firm's name as people type it: the full name, the singular form and the
 * short form. Search engines ignore capitals, so "srv" and "SRV" are the same
 * search. Listed first on every page, and given as the business's and the
 * website's alternateName in the structured data (src/seo/build.ts).
 */
export const BRAND_KEYWORDS = ['SRV Associates', 'SRV Associate', 'SRV'];
export const BRAND_ALIASES = BRAND_KEYWORDS.slice(1);

const TOPIC_KEYWORDS: Record<RoutePath, string[]> = {
  '/': [
    'structural engineer in Visakhapatnam',
    'construction company in Vizag',
    'building contractors in Visakhapatnam',
    'architects in Visakhapatnam',
    'house construction in Vizag',
    'civil engineer in Visakhapatnam',
    'turnkey construction Visakhapatnam',
  ],
  '/services': [
    'construction services in Visakhapatnam',
    'structural design Vizag',
    '3D elevation design Visakhapatnam',
    '2D and 3D house plans',
    'interior designers in Vizag',
    'land survey Visakhapatnam',
    'Vastu consultant in Visakhapatnam',
    'landscape design Vizag',
    '3D walkthrough',
  ],
  '/about': [
    'licensed structural engineer Visakhapatnam',
    'structural consultant Vizag',
    'P. Narasimha Murthy',
    'M.Tech structural engineer',
    'SRV Associates Visakhapatnam',
  ],
  '/gallery': [
    'house elevation designs',
    '3D elevation Visakhapatnam',
    'duplex house design',
    'apartment elevation design',
    'villa design Vizag',
    'construction projects in Visakhapatnam',
  ],
  '/contact': [
    'contact SRV Associates',
    'free construction consultation Visakhapatnam',
    'structural engineer in Arilova',
    'builders near Arilova Visakhapatnam',
    'construction company contact Vizag',
  ],
};

/** Every page: the brand names first, then that page's topic phrases. */
export const PAGE_KEYWORDS = Object.fromEntries(
  Object.entries(TOPIC_KEYWORDS).map(([path, topics]) => [path, [...BRAND_KEYWORDS, ...topics]]),
) as Record<RoutePath, string[]>;

/** Everyday names for each service, keyed by service slug (src/data/services.ts). */
export const SERVICE_KEYWORDS: Record<string, string[]> = {
  constructions: ['building construction in Visakhapatnam', 'turnkey house construction', 'residential and commercial construction'],
  'interior-designs': ['interior designers in Visakhapatnam', 'home interior design', 'false ceiling and lighting design'],
  'civil-consultant': ['civil engineering consultant in Visakhapatnam', 'construction estimation and BOQ', 'site inspection'],
  '3d-walkthrough': ['3D walkthrough', '3D house rendering', 'architectural visualisation'],
  landscape: ['landscape design in Visakhapatnam', 'garden design', 'hardscape design'],
  'survey-works': ['land survey in Visakhapatnam', 'topographic survey', 'boundary survey'],
  elevations: ['front elevation design', '3D elevation design', 'house elevation'],
  'structural-designs': ['structural design in Visakhapatnam', 'RCC structural design', 'structural engineering'],
  '2d-3d-designs': ['2D floor plans', '3D house plans', 'building plan drawings'],
  'vastu-consultant': ['Vastu consultant in Visakhapatnam', 'Vastu house plan', 'Vastu compliant design'],
  architecture: ['architects in Visakhapatnam', 'architectural design', 'house design'],
};
