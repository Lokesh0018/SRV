#!/usr/bin/env node
/*
 * Writes AVIF copies of the site photos next to their WebP files, for
 * <picture> to serve with the WebP as fallback (see src/components/shared/Picture.tsx).
 *
 *   node scripts/encode-avif.mjs          encode what is missing or out of date
 *   node scripts/encode-avif.mjs --force  re-encode everything
 *
 * Needs ffmpeg with libaom-av1 (and libwebp for the plate-10 WebP re-encode)
 * on PATH. Sources are the largest file available for each photo:
 *   - services and before/after compare frames: the 4K masters in
 *     design-source/ (git-ignored, so those are skipped if it is missing)
 *   - gallery plates: the full-size public/media/gallery/plate-NN.webp
 *   - About/Home portraits: design-source/images-original
 *
 * Quality: each AVIF matches the SSIM of the WebP beside it, both measured
 * against the source scaled to the same width. The CRF that does that varies a
 * lot by photo and width (about 22 at 640px, 26-34 at 960-1440px), so it is
 * found per file by bisection, keeping the highest CRF (smallest file) that
 * scores within SSIM_SLACK of the WebP. A file with no WebP beside it uses CRF 32.
 * plate-10 is a dense rebar-and-foliage shot that costs twice the other plates
 * at any setting, so it keeps a fixed CRF 36 and its WebPs are re-encoded at
 * q40 (-13%, the loss hides in the texture).
 */
import { spawn } from 'node:child_process';
import { existsSync, renameSync, rmSync, statSync } from 'node:fs';
import { cpus } from 'node:os';

const FORCE = process.argv.includes('--force');
const CRF = 32;
const CRF_RANGE = [16, 40];
const SSIM_SLACK = 0.002;
const DENSE = { 'plate-10': { crf: 36, webpQuality: 40 } };

const SERVICES = [
  '2d-3d-designs', '3d-walkthrough', 'architecture', 'civil-consultant', 'constructions', 'elevations',
  'interior-designs', 'landscape', 'structural-designs', 'survey-works', 'vastu-consultant',
];
const COMPARE = ['frame-before', 'frame-after', 'interior-before', 'interior-after', 'villa-before', 'villa-after'];
const PLATES = Array.from({ length: 24 }, (_, i) => `plate-${String(i + 1).padStart(2, '0')}`);

/** @type {{ src: string, out: string, width: number, crf?: number, webpQuality?: number }[]} */
const jobs = [];
for (const slug of SERVICES) {
  for (const w of [640, 960, 1440]) {
    jobs.push({ src: `design-source/services-4k/${slug}.webp`, out: `public/media/services/${slug}-${w}.avif`, width: w });
  }
}
for (const name of COMPARE) {
  jobs.push({ src: `design-source/gallery-4k/${name}.webp`, out: `public/media/compare/${name}-960.avif`, width: 960 });
  jobs.push({ src: `design-source/gallery-4k/${name}.webp`, out: `public/media/compare/${name}.avif`, width: 1440 });
}
for (const plate of PLATES) {
  const dense = DENSE[plate] ?? {};
  for (const w of [480, 960]) {
    jobs.push({ src: `public/media/gallery/${plate}.webp`, out: `public/media/gallery/${plate}-${w}.avif`, width: w, crf: dense.crf });
    if (dense.webpQuality) {
      jobs.push({ src: `public/media/gallery/${plate}.webp`, out: `public/media/gallery/${plate}-${w}.webp`, width: w, webpQuality: dense.webpQuality });
    }
  }
}
jobs.push({ src: 'design-source/images-original/srv-founder.webp', out: 'src/assets/images/srv-founder.avif', width: 800 });
jobs.push({ src: 'design-source/images-original/home-about.webp', out: 'src/assets/images/home-about.avif', width: 736 });

// an output is current when it is newer than both its source and this script
// (so changing a quality setting here re-encodes)
const SCRIPT_TIME = statSync(new URL(import.meta.url)).mtimeMs;
const upToDate = ({ src, out }) =>
  !FORCE && existsSync(out) && statSync(out).mtimeMs >= Math.max(statSync(src).mtimeMs, SCRIPT_TIME);

function ffmpegArgs({ src, out, width, crf = CRF, webpQuality }) {
  const scale = `scale=${width}:-2:flags=lanczos`;
  if (webpQuality) {
    return ['-y', '-v', 'error', '-i', src, '-vf', scale, '-c:v', 'libwebp', '-quality', String(webpQuality),
      '-compression_level', '6', '-preset', 'photo', out];
  }
  // full-range BT.709 with sRGB transfer, tagged, so browsers show the same
  // colours as the WebP
  return ['-y', '-v', 'error', '-i', src,
    '-vf', `${scale}:out_color_matrix=bt709:out_range=pc,format=yuv420p`,
    '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', String(crf), '-cpu-used', '2', '-row-mt', '1',
    '-color_range', 'pc', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', out];
}

const ffmpeg = (args, label) =>
  new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err += d));
    p.on('error', reject);
    p.on('close', (code) => (code ? reject(new Error(`${label}: ${err.trim()}`)) : resolve(err)));
  });

/**
 * SSIM (0-1) of `file` against `src` scaled to `file`'s own size. (Some older
 * WebP thumbnails are a pixel taller or shorter than `scale=w:-2` gives.)
 */
async function ssim(file, src) {
  const graph = '[0:v]split[a][b];[1:v][b]scale=rw:rh:flags=lanczos,format=rgb24[ref];[a]format=rgb24[img];[img][ref]ssim';
  const log = await ffmpeg(['-v', 'info', '-i', file, '-i', src, '-lavfi', graph, '-f', 'null', '-'], file);
  const m = /All:([\d.]+)/.exec(log);
  if (!m) throw new Error(`${file}: no SSIM in ffmpeg output`);
  return Number(m[1]);
}

const webpSibling = (out) => out.replace(/\.avif$/, '.webp');

/** Encodes one job; for an AVIF with a WebP beside it, picks the CRF by SSIM. Returns a log note. */
async function run(job) {
  const target = job.out.endsWith('.avif') && job.crf === undefined && existsSync(webpSibling(job.out))
    ? (await ssim(webpSibling(job.out), job.src)) - SSIM_SLACK
    : null;
  if (target === null) {
    await ffmpeg(ffmpegArgs(job), job.out);
    return job.webpQuality ? `webp q${job.webpQuality}` : `crf ${job.crf ?? CRF}`;
  }
  // SSIM falls as CRF rises: find the highest CRF still at or above target
  const trial = job.out.replace(/\.avif$/, '.trial.avif');
  let [lo, hi] = CRF_RANGE;
  let best = null;
  while (lo <= hi) {
    const crf = (lo + hi) >> 1;
    await ffmpeg(ffmpegArgs({ ...job, out: trial, crf }), job.out);
    const score = await ssim(trial, job.src);
    if (score >= target) {
      best = { crf, score };
      renameSync(trial, job.out);
      lo = crf + 1;
    } else {
      hi = crf - 1;
    }
  }
  rmSync(trial, { force: true });
  if (!best) {
    // even the lowest CRF falls short: keep that, it is the closest there is
    await ffmpeg(ffmpegArgs({ ...job, crf: CRF_RANGE[0] }), job.out);
    return `crf ${CRF_RANGE[0]} (below WebP SSIM ${(target + SSIM_SLACK).toFixed(4)})`;
  }
  const kb = (f) => Math.round(statSync(f).size / 1024);
  return `crf ${best.crf}, SSIM ${best.score.toFixed(4)} vs WebP ${(target + SSIM_SLACK).toFixed(4)}, ` +
    `${kb(job.out)} KB vs ${kb(webpSibling(job.out))} KB`;
}

const missing = [...new Set(jobs.filter((j) => !existsSync(j.src)).map((j) => j.src))];
if (missing.length) console.warn(`skipping ${missing.length} missing source(s):\n  ${missing.join('\n  ')}`);
// a WebP re-encode reads the full plate, never its own output, so order is free
const todo = jobs.filter((j) => existsSync(j.src) && !upToDate(j));
console.log(`${todo.length} file(s) to encode, ${jobs.length - todo.length - missing.length} up to date`);

// libaom already uses a few threads per image; a few images at once fills the CPU
const parallel = Math.max(1, Math.min(4, Math.floor(cpus().length / 3)));
let next = 0;
let done = 0;
let failed = 0;
await Promise.all(
  Array.from({ length: parallel }, async () => {
    while (next < todo.length) {
      const job = todo[next++];
      try {
        const note = await run(job);
        done++;
        console.log(`[${done}/${todo.length}] ${job.out}  ${note}`);
      } catch (e) {
        failed++;
        console.error(String(e.message ?? e));
      }
    }
  }),
);
if (failed) {
  console.error(`${failed} file(s) failed`);
  process.exit(1);
}
