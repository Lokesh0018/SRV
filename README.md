# SRV Associates — website

Marketing site for SRV Associates (architecture, structural design, construction).
React 19 + TypeScript, built with Vite, animated with GSAP/ScrollTrigger, deployed as static files to an Apache host.

## Commands

```bash
npm install
npm run dev          # local dev server
npm run build        # type-check + production build into dist/ + performance budgets
npm run preview      # serve the production build locally
npm run lint         # oxlint
npm run check:size   # re-check an existing dist/ against the performance budgets
```

Deploy by uploading the contents of `dist/`. It includes `.htaccess` (SPA routing, compression, cache headers, video MIME types, and security headers: a Content-Security-Policy whose inline-script hashes the build fills in, plus X-Frame-Options, HSTS and nosniff).

## Project layout

```
src/
  main.tsx, App.tsx, routes.ts (lazy-loaded routes and their prefetching)
  pages/        HomePage, AboutPage, ServicesPage, GalleryPage, ContactPage (each with its CSS)
  components/   each component sits next to its own CSS file
    layout/     Navbar, Footer, FooterScene (the footer's animated skyline, lazy-loaded)
    home/       hero/ (HomeHero and its loader, video, copy, scroll animation),
                HomeAbout, HomeServices, HomeIdea, HomeMarquee, HomeContact
    about/      AboutHero, AboutFounder, AboutServices, AboutWhy
    services/   ServiceDetailModal (lazy-loaded)
    shared/     used on several pages: FloatingProps, CautionTapeSection,
                MeasuringTapeDivider, FaqSection, ProjectCta, Picture
  hooks/        useMotionScene (every GSAP scene), usePageEntry, useOffscreenPause,
                useOfficeStatus, useServiceModal
  lib/          scrollTrigger.ts: the one place GSAP and ScrollTrigger are set up (import gsap from here)
                motion.ts: prefersReducedMotion()
                network.ts: prefersLightData() (Data Saver, 2G/3G)
                reveal.ts: playOnEnter(), one-time entrances without ScrollTrigger
  data/         services, gallery, contact and FAQ content
  seo/          meta.ts: site URL and each page's title, description and share image
                build.ts: per-page HTML, JSON-LD, sitemap.xml, robots.txt, llms.txt (run by the build)
                RouteMeta.tsx: keeps the head in step on in-app navigation
  styles/       global.css: tokens, base styles and the shared .section-label
  assets/       imported, so Vite hashes and caches them:
                images/, props/ (the floating construction props), video/ (hero)
public/
  media/        logos, favicons, hero posters, services/, gallery/ and compare/ photos
  (server/.htaccess is the Apache config template, written into dist by the build)
scripts/
  check-budgets.mjs
  hero-video/   grade.py + encode.sh: rebuild the hero video and posters from the master
```

Fonts are self-hosted through `@fontsource` packages (imported in `src/main.tsx`). Don't add Google Fonts links. They would duplicate the fonts and block rendering. The build preloads the Latin Space Grotesk and Geist files (`preloadFonts` in `vite.config.ts`). Instrument Serif is only used in italic, so only the italic is imported.

## Search, answer engines and link previews

The build writes one HTML file per page (`index.html`, `about.html`, `services.html`, `gallery.html`, `contact.html`) plus `404.html`, `sitemap.xml`, `robots.txt` and `llms.txt`. Each page file has its own title, description, canonical link, Open Graph/Twitter tags, schema.org JSON-LD (business, founder, services, breadcrumbs, FAQ) and a text copy of the page for crawlers that don't run JavaScript. `.htaccess` serves `/about` from `about.html` and returns a real 404 for unknown addresses.

- Change a page's title, description or share image in `src/seo/meta.ts`. Share images are 1200×630 JPGs in `public/media/og/`.
- FAQ answers live in `src/data/faq.ts`: the page, the JSON-LD and llms.txt all read them from there.
- Adding a page: add it to `src/routes.ts`, `src/seo/meta.ts`, `mainHtml()` in `src/seo/build.ts` and the page list in `server/.htaccess`.

## Performance rules

The site went from a Lighthouse mobile score of 3 to 69 on the home page. `Improvements.md` lists the measured problems that remain and the next steps. To keep it fast:

- **Budgets** (`scripts/check-budgets.mjs`, run by every build, which fails when one is exceeded): at most 180 KB of gzipped JS to open any one page, 200 KB for all pages together, 90 KB per chunk; images 200 KB (hero posters 240 KB); gallery grid sizes 180 KB and full lightbox photos 400 KB; videos 17 MB (a safety net: the hero is encoded for quality).
- **Images:** WebP, sized at about 2× their largest display size, normally under 100 KB. Ship a small size (`-640`/`-480`) and a `-960` next to the full file and use `srcSet`/`sizes`. Below-the-fold images get `loading="lazy" decoding="async"`. No spaces in file names.
- **Gallery photos:** `public/media/gallery/plate-NN.webp` (full, lightbox only) plus `plate-NN-480.webp` and `plate-NN-960.webp` for the grid. Before/after images: `public/media/compare/<pair>-<before|after>.webp` (1440) and `-960.webp`, made from `design-source/gallery-4k/`.
- **Never put source/master files in `public/`.** Everything there is deployed as-is.
- **Hero video:** encoded for quality (see above), with `preload="metadata"` so it streams in behind the poster and never delays the first paint. The poster must be the video's first frame. On Data Saver or 2G/3G only the poster is shown (`src/lib/network.ts`).
- **Looping animations** pause off-screen: give the section's root to `useOffscreenPause` (`src/hooks`).
- **Scroll animations:** a one-time entrance uses `playOnEnter` (`src/lib/reveal.ts`), not a ScrollTrigger. Use ScrollTrigger only for pins and scrubs, and ask for refreshes through `requestRefresh` (`src/lib/scrollTrigger.ts`), never `ScrollTrigger.refresh()` directly.
- **GSAP scenes:** build them with `useMotionScene(ref, scene, { lazy })` (`src/hooks`): it scopes selectors to the section, skips the scene under reduced motion and reverts it on unmount. Pass `lazy: true` for scroll-scrubbed scenes below the fold, so their triggers are created only as the section nears the screen.
- **Floating props:** use `FloatingProps` (`src/components/shared`) and position each prop with a class in the section's CSS.

## Design masters

Full-size originals (hero renders, the hero video masters, uncompressed images, 822×720 logos, design notes) are kept in `design-source/`. That folder is **git-ignored**, so keep a copy in shared storage. It is not part of the site.

### Re-encoding the hero video

The hero is encoded for **quality first**: the result should be indistinguishable from the master (SSIM about 0.97–0.98 against it), not as small as possible. Source: `design-source/video/hero-source-1080p.mp4` (the construction time-lapse, 1080p, 12 Mbps; ffmpeg needed, `npx ffmpeg-static` works too).

| File | Used by | Size |
|---|---|---|
| `src/assets/video/hero-1920.webm` | larger screens | ~15 MB |
| `src/assets/video/hero-1280.webm` | phones (≤ 800 px) | ~6.3 MB |

WebM (VP9) only, no MP4. Chrome, Edge, Firefox and current Safari (macOS Big Sur+, iOS 17.4+) play it; older Safari keeps showing the poster.

```bash
bash scripts/hero-video/encode.sh   # rebuilds both videos and both posters from the master
```

The script bakes the hero's colour grade into the frames first (`scripts/hero-video/grade.py`, the same maths as the CSS filter `saturate(1.05) contrast(1.08) brightness(0.95) sepia(0.04)` it replaced), so the browser shows the video without filtering every frame. It then encodes VP9 at CRF 36 (1920) and 38 (1280), with the index (Cues) at the start of the file so playback can begin without first fetching the end.

AV1 was tested and was no smaller than VP9 at this quality, so it is not used. Posters (`public/media/hero-poster-{1280,1920}.webp`) are the master's graded first frame, saved as WebP at quality 80.

On the page the video loads last: the poster carries the hero until the page has loaded and the intro has lifted, then the sources are attached (`HomeHero.tsx`). It pauses when the hero is scrolled away or the tab is hidden.
