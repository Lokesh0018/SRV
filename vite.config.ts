import { mkdirSync, writeFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin, type Rollup } from 'vite'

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
  plugins: [react(), preloadFonts(), firstLoadReport()],
  server: {
    port: 5174,
  },
  build: {
    rollupOptions: {
      output: {
        // Libraries change far less often than app code; separate chunks keep
        // them cached across deploys.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          // checked first: 'lucide-react' would also match the react test below
          if (id.includes('lucide-react')) return 'vendor-icons';
          if (id.includes('gsap')) return 'vendor-gsap';
          if (/[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(id)) {
            return 'vendor-react';
          }
        },
      },
    },
  },
})
