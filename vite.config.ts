import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin, type Rollup } from 'vite'
import { llmsTxt, notFoundDocument, pageDocument, robotsTxt, sitemapXml } from './src/seo/build.ts'
import { ROUTES } from './src/seo/meta.ts'

/*
 * Headings (Space Grotesk) and body text (Geist) are the largest paint on
 * most pages, so their Latin files are preloaded. The file names carry a
 * content hash, so the links are written after the bundle exists.
 */
const PRELOAD_FONTS = [/space-grotesk-latin-wght-normal-[\w-]+\.woff2$/, /geist-latin-wght-normal-[\w-]+\.woff2$/]

function preloadFonts(): Plugin {
  return {
    name: 'srv-preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return
        return Object.keys(ctx.bundle)
          .filter((file) => PRELOAD_FONTS.some((re) => re.test(file)))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
            injectTo: 'head-prepend' as const,
          }))
      },
    },
  }
}

/*
 * Route chunks are loaded with import() once the entry bundle has run, so on
 * a first visit a page's own JS and CSS were only requested after the entry
 * and vendor bundles had downloaded and executed: a waterfall that kept every
 * page but Home blank until then. This writes a tiny inline script into
 * index.html that looks at the URL and preloads that route's files at once,
 * in parallel with the entry. The path-to-page map is read from src/routes.ts
 * (its `'/path': () => import('./pages/Page')` lines), so it can't drift.
 */
const ROUTE_LINE = /'(\/[\w-]*)'\s*:\s*\(\)\s*=>\s*import\('\.\/pages\/(\w+)'\)/g

function preloadRouteChunk(): Plugin {
  return {
    name: 'srv-preload-route-chunk',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return
        const pages = [...readFileSync('src/routes.ts', 'utf8').matchAll(ROUTE_LINE)]
        if (!pages.length) throw new Error('srv-preload-route-chunk: no routes found in src/routes.ts')

        const chunks = Object.values(ctx.bundle).filter((c): c is Rollup.OutputChunk => c.type === 'chunk')
        const byFile = new Map(chunks.map((c) => [c.fileName, c]))
        const closure = (file: string, seen = new Set<string>()) => {
          if (seen.has(file)) return seen
          seen.add(file)
          byFile.get(file)?.imports.forEach((dep) => closure(dep, seen))
          return seen
        }
        const cssOf = (files: Set<string>) =>
          new Set([...files].flatMap((f) => [...(byFile.get(f)?.viteMetadata?.importedCss ?? [])]))

        const entry = chunks.find((c) => c.isEntry)
        if (!entry) return
        // the entry's own files are already in index.html
        const entryJs = closure(entry.fileName)
        const entryCss = cssOf(entryJs)

        const map: Record<string, [string[], string[]]> = {}
        for (const [, path, page] of pages) {
          const chunk = chunks.find((c) => c.isDynamicEntry && c.facadeModuleId?.replace(/\\/g, '/').endsWith(`/src/pages/${page}.tsx`))
          if (!chunk) throw new Error(`srv-preload-route-chunk: no chunk for ${path} (src/pages/${page}.tsx)`)
          const js = closure(chunk.fileName)
          map[path] = [
            [...js].filter((f) => !entryJs.has(f)).map((f) => `/${f}`),
            [...cssOf(js)].filter((f) => !entryCss.has(f)).map((f) => `/${f}`),
          ]
        }

        // crossorigin '' matches the requests Vite's import() preloader makes,
        // so the browser reuses these downloads instead of fetching twice
        const script = `(function(){var m=${JSON.stringify(map)};var p=location.pathname.replace(/\\/+$/,'')||'/';var f=m[p];if(!f)return;` +
          `function a(h,r){var l=document.createElement('link');l.rel=r;l.href=h;l.crossOrigin='';if(r==='preload')l.as='style';document.head.appendChild(l)}` +
          `f[1].forEach(function(h){a(h,'preload')});f[0].forEach(function(h){a(h,'modulepreload')})})()`
        return [{ tag: 'script', children: script, injectTo: 'head' as const }]
      },
    },
  }
}

/*
 * Search / answer-engine output (see src/seo/build.ts): once index.html is
 * final, write one HTML file per page with its own title, description,
 * canonical link, social tags, JSON-LD and a text copy of its content
 * (index.html for /, about.html for /about ...), a 404.html, and
 * sitemap.xml, robots.txt and llms.txt. server/.htaccess maps /about to
 * about.html and answers unknown addresses with 404.html and a real 404.
 */
function seoPages(): Plugin {
  return {
    name: 'srv-seo-pages',
    apply: 'build',
    writeBundle(options, bundle) {
      const dir = options.dir ?? 'dist'
      const shellAsset = bundle['index.html']
      if (!shellAsset || shellAsset.type !== 'asset') throw new Error('srv-seo-pages: no index.html in the bundle')
      const shell = String(shellAsset.source)
      for (const route of ROUTES) {
        const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`
        writeFileSync(`${dir}/${file}`, pageDocument(shell, route))
      }
      writeFileSync(`${dir}/404.html`, notFoundDocument(shell))
      writeFileSync(`${dir}/sitemap.xml`, sitemapXml(new Date().toISOString().slice(0, 10)))
      writeFileSync(`${dir}/robots.txt`, robotsTxt())
      writeFileSync(`${dir}/llms.txt`, llmsTxt())
      writeHtaccess(dir, ['index.html', ...ROUTES.slice(1).map((r) => `${r.slice(1)}.html`), '404.html'])
    },
  }
}

/*
 * The Apache config lives in server/.htaccess, outside public/, because it
 * is a template: Vite would copy a public/ file over the finished one.
 * Its Content-Security-Policy allows only this site's
 * script files and, by SHA-256 hash, the inline scripts in the pages (theme,
 * loader, scroll setup). Any other inline script, such as one injected through
 * an XSS bug, is refused by the browser. The hashes change whenever those
 * scripts change, so they are computed here from the finished pages and
 * written over the __CSP_SCRIPT_HASHES__ placeholder as dist/.htaccess is written.
 * JSON-LD blocks are data, not code, so they need no hash.
 */
function writeHtaccess(dir: string, pages: string[]) {
  const hashes = new Set<string>()
  for (const page of pages) {
    const html = readFileSync(`${dir}/${page}`, 'utf8')
    for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\bsrc=|application\/ld\+json/.test(attrs)) continue
      // Browsers hash the script as parsed, where every line break is "\n";
      // index.html may be saved with Windows "\r\n" line breaks.
      const parsed = body.replace(/\r\n?/g, '\n')
      hashes.add(`'sha256-${createHash('sha256').update(parsed, 'utf8').digest('base64')}'`)
    }
  }
  const htaccess = readFileSync('server/.htaccess', 'utf8')
  if (!htaccess.includes('__CSP_SCRIPT_HASHES__')) throw new Error('srv-seo-pages: no __CSP_SCRIPT_HASHES__ in server/.htaccess')
  if (!hashes.size) throw new Error('srv-seo-pages: found no inline scripts to hash')
  writeFileSync(`${dir}/.htaccess`, htaccess.replace('__CSP_SCRIPT_HASHES__', [...hashes].sort().join(' ')))
}

// https://vite.dev/config/
/*
 * Records which JS files each route needs on first load (the entry, the
 * route's chunk, and everything they import statically) for
 * scripts/check-budgets.mjs. Written outside dist so it is never deployed.
 */
const FIRST_LOAD_REPORT = 'node_modules/.cache/srv/first-load.json'

function firstLoadReport(): Plugin {
  return {
    name: 'srv-first-load-report',
    apply: 'build',
    writeBundle(_options, bundle) {
      const chunks = Object.values(bundle).filter((c): c is Rollup.OutputChunk => c.type === 'chunk')
      const byFile = new Map(chunks.map((c) => [c.fileName, c]))
      const closure = (file: string, seen: Set<string>) => {
        if (seen.has(file)) return seen
        seen.add(file)
        byFile.get(file)?.imports.forEach((dep) => closure(dep, seen))
        return seen
      }
      const entry = chunks.find((c) => c.isEntry)
      if (!entry) return
      const base = closure(entry.fileName, new Set())
      const routes = Object.fromEntries(
        chunks
          .filter((c) => c.isDynamicEntry)
          .map((c) => [c.name, [...closure(c.fileName, new Set(base))]]),
      )
      mkdirSync('node_modules/.cache/srv', { recursive: true })
      writeFileSync(FIRST_LOAD_REPORT, JSON.stringify({ entry: [...base], routes }, null, 2))
    },
  }
}

export default defineConfig({
  plugins: [react(), preloadFonts(), preloadRouteChunk(), firstLoadReport(), seoPages()],
  server: {
    port: 5174,
  },
  build: {
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Libraries change far less often than app code; separate chunks
            // keep them cached across deploys.
            { name: 'vendor-icons', test: /[\\/]node_modules[\\/]lucide-react[\\/]/, priority: 3 },
            { name: 'vendor-gsap', test: /[\\/]node_modules[\\/]gsap[\\/]/, priority: 3 },
            { name: 'vendor-react', test: /[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/, priority: 3 },
            // (Rolldown always emits its runtime helpers, 0.6 KB, as their own
            // file; it is listed in index.html, so it loads with the entry.)
            // App modules used by two or more pages (FAQ, caution tape, CTA,
            // service data, the prop images, office hours...) were each their
            // own small chunk, so a page made up to 7 extra requests for them.
            // They go into one chunk instead; the pages that use fewer of them
            // load a few KB they don't need, which costs less than the round trips.
            {
              name: 'shared',
              test: (id) => /[\\/]src[\\/]/.test(id) && !/[\\/]src[\\/]pages[\\/]/.test(id),
              minShareCount: 2,
              priority: 2,
            },
          ],
        },
      },
    },
  },
})
