/*
 * Build-time SEO / AEO / GEO output, used by the srv-seo-pages plugin in
 * vite.config.ts. Not imported by the app.
 *
 * The site renders in the browser, so the HTML a crawler downloads used to be
 * the same empty shell for every address. Search engines run the JavaScript,
 * but most AI answer engines (and link previews in chat apps) read only the
 * HTML. For each page this writes:
 *   - its own <title>, description, canonical link, Open Graph / Twitter tags
 *   - schema.org JSON-LD: the business (address, hours, phone, services,
 *     founder), the page, breadcrumbs, and the FAQ where the page shows one
 *   - a plain-text copy of the page's content inside #root. The app replaces
 *     it on start; with JavaScript it is never displayed (html.srv-js), and
 *     without JavaScript it is a readable page.
 * plus sitemap.xml, robots.txt and llms.txt.
 *
 * Everything is generated from the same data the pages render (src/data), so
 * the copies can't drift from what visitors see.
 */
import { CONTACT, MAPS_DIRECTIONS_URL } from '../data/contact.ts';
import { SERVICES } from '../data/services.ts';
import { FAQ_QUESTIONS, FAQ_TOPICS, type FaqTopic } from '../data/faq.ts';
import { GALLERY_ITEMS } from '../data/gallery.ts';
import { BRAND_ALIASES, PAGE_KEYWORDS, SERVICE_KEYWORDS } from './keywords.ts';
import { PAGES, ROUTES, SITE_NAME, SITE_URL, NOT_FOUND_META, absoluteUrl, type RoutePath } from './meta.ts';

/* ---------- helpers ---------- */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON for a <script> element: "</" would end the element early. */
const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/<\//g, '<\\/');

const FAQ_BY_PAGE: Partial<Record<RoutePath, FaqTopic[]>> = {
  '/': FAQ_TOPICS.home,
  '/services': FAQ_TOPICS.services,
  '/contact': FAQ_TOPICS.contact,
};

const BUSINESS_ID = `${SITE_URL}/#business`;
const FOUNDER_ID = `${SITE_URL}/#founder`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const PHONE_E164 = CONTACT.phoneHref.replace('tel:', '');
const [streetAddress] = CONTACT.addressLines;

/* ---------- structured data ---------- */

function businessNode() {
  return {
    '@type': ['GeneralContractor', 'ProfessionalService'],
    '@id': BUSINESS_ID,
    name: SITE_NAME,
    alternateName: BRAND_ALIASES,
    slogan: 'From ground to sky',
    description:
      'Structural engineering, architecture and construction firm in Visakhapatnam, Andhra Pradesh. Services: ' +
      SERVICES.map((s) => s.title).join(', ') +
      '.',
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/media/srv-logo.webp` },
    image: `${SITE_URL}${PAGES['/'].ogImage}`,
    telephone: PHONE_E164,
    email: CONTACT.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${streetAddress}, Arilova`,
      addressLocality: 'Visakhapatnam',
      addressRegion: 'Andhra Pradesh',
      postalCode: '530057',
      addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 17.7664009, longitude: 83.3149972 },
    hasMap: MAPS_DIRECTIONS_URL,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '09:00',
        closes: '19:00',
      },
    ],
    areaServed: [
      { '@type': 'City', name: 'Visakhapatnam' },
      { '@type': 'State', name: 'Andhra Pradesh' },
    ],
    founder: { '@id': FOUNDER_ID },
    knowsAbout: SERVICES.map((s) => s.title),
    keywords: PAGE_KEYWORDS['/'].join(', '),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: PHONE_E164,
      email: CONTACT.email,
      areaServed: 'IN',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Engineering, design and construction services',
      itemListElement: SERVICES.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@id': `${SITE_URL}/services#${s.slug}` },
      })),
    },
  };
}

function founderNode() {
  return {
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name: CONTACT.founder,
    jobTitle: 'Principal Structural Engineer & Founder',
    description: `${CONTACT.credentials}. Over 20 years of experience in structural engineering in Visakhapatnam.`,
    worksFor: { '@id': BUSINESS_ID },
    knowsAbout: ['Structural engineering', 'RCC design', 'Construction'],
  };
}

function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: BRAND_ALIASES,
    inLanguage: 'en-IN',
    publisher: { '@id': BUSINESS_ID },
  };
}

function serviceNodes() {
  return SERVICES.map((s) => ({
    '@type': 'Service',
    '@id': `${SITE_URL}/services#${s.slug}`,
    name: s.title,
    alternateName: SERVICE_KEYWORDS[s.slug] ?? [],
    description: s.detail ? `${s.desc} ${s.detail}` : s.desc,
    serviceType: s.title,
    url: `${SITE_URL}/services#${s.slug}`,
    image: `${SITE_URL}/media/services/${s.slug}-960.webp`,
    provider: { '@id': BUSINESS_ID },
    areaServed: { '@type': 'City', name: 'Visakhapatnam' },
  }));
}

const PAGE_TYPE: Record<RoutePath, string> = {
  '/': 'WebPage',
  '/services': 'WebPage',
  '/about': 'AboutPage',
  '/gallery': 'CollectionPage',
  '/contact': 'ContactPage',
};

function pageGraph(path: RoutePath) {
  const meta = PAGES[path];
  const url = absoluteUrl(path);
  const graph: Record<string, unknown>[] = [];

  const page: Record<string, unknown> = {
    '@type': PAGE_TYPE[path],
    '@id': `${url}#webpage`,
    url,
    name: meta.title,
    description: meta.description,
    keywords: PAGE_KEYWORDS[path].join(', '),
    inLanguage: 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': BUSINESS_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_URL}${meta.ogImage}` },
  };
  if (path !== '/') page.breadcrumb = { '@id': `${url}#breadcrumb` };
  if (path === '/about') page.mainEntity = { '@id': FOUNDER_ID };
  graph.push(page);

  // the business and the site are described on every page, so any single
  // page an engine lands on carries the address, hours and phone
  graph.push(businessNode(), websiteNode(), founderNode());

  if (path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: meta.label, item: url },
      ],
    });
  }

  // services are referenced by the business's offer catalogue on every page
  graph.push(...serviceNodes());

  const faq = FAQ_BY_PAGE[path];
  if (faq) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      isPartOf: { '@id': `${url}#webpage` },
      mainEntity: faq.map((topic) => {
        const [question, answer] = FAQ_QUESTIONS[topic];
        return { '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } };
      }),
    });
  }

  if (path === '/gallery') {
    graph.push({
      '@type': 'ImageGallery',
      '@id': `${url}#plates`,
      name: 'SRV Associates project gallery',
      isPartOf: { '@id': `${url}#webpage` },
      image: GALLERY_ITEMS.map((item) => ({
        '@type': 'ImageObject',
        contentUrl: `${SITE_URL}${item.image}`,
        name: item.title,
        caption: item.caption,
        description: item.alt,
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ---------- <head> ---------- */

function headTags(path: RoutePath) {
  const meta = PAGES[path];
  const url = absoluteUrl(path);
  const image = `${SITE_URL}${meta.ogImage}`;
  return [
    `<link rel="canonical" href="${url}" />`,
    `<meta name="keywords" content="${esc(PAGE_KEYWORDS[path].join(', '))}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(meta.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${esc(meta.ogImageAlt)}" />`,
    // geographic targeting for a local business
    `<meta name="geo.region" content="IN-AP" />`,
    `<meta name="geo.placename" content="Visakhapatnam" />`,
    `<meta name="geo.position" content="17.7664009;83.3149972" />`,
    `<meta name="ICBM" content="17.7664009, 83.3149972" />`,
    `<script type="application/ld+json">${jsonForScript(pageGraph(path))}</script>`,
  ].join('\n    ');
}

/* ---------- crawler-readable body ---------- */

const navHtml = () =>
  `<nav aria-label="Main"><ul>${ROUTES.map(
    (r) => `<li><a href="${r}">${esc(PAGES[r].label)}</a></li>`,
  ).join('')}</ul></nav>`;

const faqHtml = (topics: FaqTopic[]) =>
  `<section><h2>Frequently asked questions</h2>${topics
    .map((t) => {
      const [q, a] = FAQ_QUESTIONS[t];
      return `<h3>${esc(q)}</h3><p>${esc(a)}</p>`;
    })
    .join('')}</section>`;

const servicesHtml = (withDetail: boolean) =>
  `<ul>${SERVICES.map(
    (s) =>
      `<li id="${s.slug}"><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p>${
        withDetail && s.detail ? `<p>${esc(s.detail)}</p>` : ''
      }${withDetail ? `<p>Includes: ${s.scope.map(esc).join(', ')}.</p>` : ''}</li>`,
  ).join('')}</ul>`;

const contactHtml = () =>
  `<section><h2>Contact SRV Associates</h2><address>` +
  `${CONTACT.addressLines.map(esc).join('<br />')}<br />` +
  `Phone: <a href="${CONTACT.phoneHref}">${esc(CONTACT.phoneDisplay)}</a><br />` +
  `Email: <a href="mailto:${CONTACT.email}">${esc(CONTACT.email)}</a></address>` +
  `<p>Hours: ${CONTACT.hours.map((h) => `${esc(h.days)}: ${esc(h.time)}`).join('; ')}.</p>` +
  `<p><a href="${esc(MAPS_DIRECTIONS_URL)}">Directions on Google Maps</a></p></section>`;

function mainHtml(path: RoutePath): string {
  switch (path) {
    case '/':
      return (
        `<h1>Engineering spaces. Building possibilities.</h1>` +
        `<p>Structural engineering, architecture, construction and interiors in Visakhapatnam, Andhra Pradesh. 15+ years, 100+ projects.</p>` +
        `<section><h2>Who we are</h2><p>SRV Associates is a construction and structural engineering firm in Visakhapatnam, dedicated to shaping enduring environments. We turn visionary concepts into structural reality through precision, advanced engineering and considered architectural design.</p></section>` +
        `<section><h2>Our services</h2>${servicesHtml(false)}<p><a href="/services">All services</a></p></section>` +
        faqHtml(FAQ_TOPICS.home) +
        contactHtml()
      );
    case '/services':
      return (
        `<h1>Eleven disciplines. Engineered on one sheet.</h1>` +
        `<p>Construction, design and engineering services from SRV Associates in Visakhapatnam.</p>` +
        `<section><h2>Services</h2>${servicesHtml(true)}</section>` +
        faqHtml(FAQ_TOPICS.services) +
        contactHtml()
      );
    case '/about':
      return (
        `<h1>Built on precision. Rooted in Visakhapatnam.</h1>` +
        `<p>A structural engineering and construction consultancy delivering thoughtful design, technical excellence and dependable project execution, from the first calculation to the final slab.</p>` +
        `<section><h2>The engineer behind every structure</h2>` +
        `<p>${esc(CONTACT.founder)}, Principal Structural Engineer &amp; Founder. ${esc(CONTACT.credentials)}.</p>` +
        `<p>With over 20 years of experience in structural engineering, ${esc(CONTACT.founder)} has been the driving force behind SRV Associates' success in the Visakhapatnam region. His expertise spans residential, commercial and infrastructure projects.</p></section>` +
        `<section><h2>Why SRV Associates</h2><ul>` +
        `<li>Proven expertise: two decades of successful project delivery across diverse sectors.</li>` +
        `<li>Quality assurance: unwavering commitment to safety standards and quality control.</li>` +
        `<li>Trust &amp; integrity: built on transparency, ethical practices and long-lasting client relationships.</li>` +
        `<li>Client-centric: your vision is our priority, with personalised solutions for every need.</li></ul></section>` +
        `<section><h2>Services</h2>${servicesHtml(false)}</section>` +
        contactHtml()
      );
    case '/gallery':
      return (
        `<h1>From blueprint to built reality.</h1>` +
        `<p>Elevations, 3D visualisations, working drawings and site photos from SRV Associates projects in Visakhapatnam.</p>` +
        `<section><h2>Project plates</h2><ul>${GALLERY_ITEMS.map(
          (item) =>
            `<li><h3>${esc(item.title)}</h3><p>${esc(item.discipline)} · ${esc(item.phase)}. ${esc(item.caption)}</p></li>`,
        ).join('')}</ul></section>` +
        contactHtml()
      );
    case '/contact':
      return (
        `<h1>Let's build something real.</h1>` +
        `<p>From conceptual architecture to structural execution, partner with SRV Associates, structural engineers and builders in Visakhapatnam, to bring your next vision to life. The first consultation is free.</p>` +
        contactHtml() +
        faqHtml(FAQ_TOPICS.contact)
      );
  }
}

export function bodyHtml(path: RoutePath) {
  return (
    `<div class="seo-doc"><header><p><a href="/">${SITE_NAME}</a></p>${navHtml()}</header>` +
    `<main>${mainHtml(path)}</main>` +
    `<footer><p>Structural engineers, architects and building contractors in Visakhapatnam (Vizag), from first sketch to handover.</p><p>© ${SITE_NAME}, Visakhapatnam, Andhra Pradesh, India.</p></footer></div>`
  );
}

/* ---------- whole documents ---------- */

/**
 * Inline head bits shared by every page: mark JavaScript as running (which
 * hides the text copy, since the app is about to draw the real page) and
 * give the no-JavaScript copy a readable layout.
 */
const SEO_DOC_HEAD =
  `<script>document.documentElement.classList.add('srv-js')</script>` +
  `<style>.srv-js .seo-doc{display:none}.seo-doc{max-width:46rem;margin:0 auto;padding:2rem 1.25rem 4rem;font:16px/1.6 system-ui,sans-serif;color:#1e2124}.seo-doc nav ul{display:flex;flex-wrap:wrap;gap:1rem;padding:0;list-style:none}.seo-doc ul{padding-left:1.25rem}</style>`;

export function pageDocument(shell: string, path: RoutePath) {
  const meta = PAGES[path];
  return finish(shell, meta.title, meta.description, headTags(path), bodyHtml(path));
}

/** The 404 page: the app shows its not-found view; search engines are told not to index it. */
export function notFoundDocument(shell: string) {
  return finish(
    shell,
    NOT_FOUND_META.title,
    NOT_FOUND_META.description,
    `<meta name="robots" content="noindex, follow" />`,
    `<div class="seo-doc"><h1>Page not found</h1><p>This page does not exist.</p>${navHtml()}</div>`,
  );
}

function finish(shell: string, title: string, description: string, head: string, body: string) {
  const replaceOnce = (html: string, find: RegExp, value: string) => {
    if (!find.test(html)) throw new Error(`srv-seo-pages: index.html has no match for ${find}`);
    return html.replace(find, () => value);
  };
  let html = shell;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = replaceOnce(
    html,
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${esc(description)}" />\n    ${head}\n    ${SEO_DOC_HEAD}`,
  );
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`);
  return html;
}

/* ---------- site files ---------- */

export function sitemapXml(lastmod: string) {
  const urls = ROUTES.map(
    (r) =>
      `  <url>\n    <loc>${absoluteUrl(r)}</loc>\n    <lastmod>${lastmod}</lastmod>\n` +
      `    <changefreq>${PAGES[r].changefreq}</changefreq>\n    <priority>${PAGES[r].priority.toFixed(1)}</priority>\n  </url>`,
  ).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt() {
  return [
    '# Every crawler is welcome, search engines and AI assistants alike:',
    '# the site is public marketing content.',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
}

/** llms.txt (llmstxt.org): a plain summary AI assistants can read in one request. */
export function llmsTxt() {
  const hours = CONTACT.hours.map((h) => `${h.days}: ${h.time}`).join('; ');
  return [
    `# ${SITE_NAME}`,
    '',
    `> Structural engineering, architecture and construction firm in Visakhapatnam (Vizag), Andhra Pradesh, India. Founded and led by ${CONTACT.founder}, ${CONTACT.credentials}, with over 20 years of experience. 15+ years in practice, 100+ projects. The first consultation is free.`,
    '',
    `Also known as: ${BRAND_ALIASES.join(', ')}.`,
    '',
    '## Contact',
    '',
    `- Office: ${CONTACT.addressLines.join(', ')}, India`,
    `- Phone and WhatsApp: ${CONTACT.phoneDisplay}`,
    `- Email: ${CONTACT.email}`,
    `- Hours: ${hours} (IST)`,
    `- Map: ${MAPS_DIRECTIONS_URL}`,
    '',
    '## Services',
    '',
    ...SERVICES.map(
      (s) =>
        `- [${s.title}](${SITE_URL}/services#${s.slug}): ${s.desc}` +
        (SERVICE_KEYWORDS[s.slug] ? ` Also known as: ${SERVICE_KEYWORDS[s.slug].join(', ')}.` : ''),
    ),
    '',
    '## Pages',
    '',
    ...ROUTES.map((r) => `- [${PAGES[r].label}](${absoluteUrl(r)}): ${PAGES[r].description}`),
    '',
    '## Frequently asked questions',
    '',
    ...FAQ_TOPICS.services.flatMap((t) => {
      const [q, a] = FAQ_QUESTIONS[t];
      return [`### ${q}`, '', a, ''];
    }),
  ].join('\n');
}
