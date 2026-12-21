// Fails (exit 1) when the production build grows past the performance budgets
// listed in README.md. Runs as part of `npm run build`; `npm run check:size`
// re-runs it against an existing dist/.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = 'dist';
// written by the srv-first-load-report plugin in vite.config.ts
const FIRST_LOAD = 'node_modules/.cache/srv/first-load.json';
const KB = 1024;
const BUDGETS = {
  routeJsGzip: 180 * KB, // JS a visitor downloads to open any one page, gzipped
  jsTotalGzip: 200 * KB, // every JS file of the site together, gzipped (growth alarm)
  jsChunkGzip: 90 * KB, // any single JS chunk, gzipped
  image: 200 * KB, // any single image, except the gallery files below
  galleryThumb: 180 * KB, // gallery grid sizes (plate-NN-480/960.webp and .avif)
  galleryFull: 400 * KB, // full gallery photos, opened only in the lightbox
  heroPoster: 240 * KB, // hero posters (the first frame, at high quality)
  // The hero video is encoded for quality by decision (README, "Re-encoding
  // the hero video"); the limit only catches an accidental huge export.
  video: 17 * KB * KB, // any single video file
};

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(DIST);

const failures = [];
const fmt = (n) => `${(n / KB).toFixed(1)} KB`;
const gz = new Map();
let jsTotal = 0;

for (const f of files) {
  const ext = extname(f).toLowerCase();
  const size = statSync(f).size;
  const name = basename(f);
  if (ext === '.js') {
    const g = gzipSync(readFileSync(f)).length;
    gz.set(name, g);
    jsTotal += g;
    if (g > BUDGETS.jsChunkGzip) failures.push(`${f}: ${fmt(g)} gzipped > ${fmt(BUDGETS.jsChunkGzip)}`);
  } else if (['.webp', '.avif', '.png', '.jpg', '.jpeg', '.gif'].includes(ext)) {
    const isGallery = /[\\/]media[\\/]gallery[\\/]/.test(f);
    const limit = name.startsWith('hero-poster-')
      ? BUDGETS.heroPoster
      : !isGallery ? BUDGETS.image : /-(480|960)\.(webp|avif)$/.test(name) ? BUDGETS.galleryThumb : BUDGETS.galleryFull;
    if (size > limit) failures.push(`${f}: ${fmt(size)} > ${fmt(limit)}`);
  } else if (['.webm', '.mp4'].includes(ext)) {
    if (size > BUDGETS.video) failures.push(`${f}: ${fmt(size)} > ${fmt(BUDGETS.video)}`);
  }
}
if (jsTotal > BUDGETS.jsTotalGzip) failures.push(`total JS: ${fmt(jsTotal)} gzipped > ${fmt(BUDGETS.jsTotalGzip)}`);
console.log(`JS total, all pages (gzip): ${fmt(jsTotal)} / ${fmt(BUDGETS.jsTotalGzip)}`);

if (existsSync(FIRST_LOAD)) {
  const { routes } = JSON.parse(readFileSync(FIRST_LOAD, 'utf8'));
  for (const [route, chunks] of Object.entries(routes)) {
    if (!/^(Home|About|Services|Gallery|Contact|NotFound)$/.test(route)) continue;
    const total = chunks.reduce((sum, file) => sum + (gz.get(basename(file)) ?? 0), 0);
    console.log(`  ${route.padEnd(9)} first load: ${fmt(total)}`);
    if (total > BUDGETS.routeJsGzip) failures.push(`${route} first-load JS: ${fmt(total)} gzipped > ${fmt(BUDGETS.routeJsGzip)}`);
  }
} else {
  console.warn(`(no ${FIRST_LOAD}: run a full build to check per-page JS)`);
}

if (failures.length) {
  console.error('\nPerformance budget exceeded:\n  ' + failures.join('\n  '));
  process.exit(1);
}
console.log('All performance budgets met.');
