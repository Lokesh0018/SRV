import React, { createContext, useContext, useEffect, useId, useRef } from 'react';
import { prefersLightData } from '../../lib/network';
import './FooterScene.css';

/*
 * Footer landscape: a dusk panorama of SRV worksites (no vehicles).
 *
 * Layers, back to front:
 *   haze       CSS gradient: warm city glow along the horizon
 *   backdrop   one wide SVG, sliced to the viewport: hills, a far and a near
 *              city with lit windows, distant tower cranes slewing
 *   worksites  a flex row of SVG modules (viewBox height 180, ground at y 170)
 *              lit by floodlights, dropped from the edges as the screen narrows
 *   ground     CSS band under everything
 *
 * Each worksite acts out SRV services:
 *   batching plant + piling rig ....... Constructions (foundations, concrete)
 *   site office ....................... Architecture, Structural Designs,
 *                                       2D & 3D Designs, 3D Walkthrough
 *   high-rise + tower crane + hoist ... Constructions, Structural Designs
 *   highway section + survey .......... Survey Works, Civil and Structural Consultant
 *   villa ............................. Elevations, Interior Designs,
 *                                       Landscape, Vastu Consultant
 *   RC frame + masonry ................ Constructions
 *   bridge + launching gantry ......... Civil and Structural Consultant
 *
 * Motion is CSS transform / opacity / stroke-dashoffset only. Every element's
 * resting style is its finished state, which is what phones, Data Saver and
 * prefers-reduced-motion get: a still frame (see useSceneClock below).
 */

const H = 180; // viewBox height of every layer
const G = 170; // ground line

const P = {
  con: '#3b4149', // concrete, lit face
  conD: '#2b3036', // concrete in shade
  conL: '#58606a', // concrete edge catching light
  slab: '#828b96', // slab edges
  steel: '#4a525d',
  steelL: '#8a939e',
  yel: '#f2b600', // crane / gantry steel
  yelD: '#a07600',
  org: '#f36a16',
  orgD: '#a3440b',
  lit: '#ffc978', // warm lit window
  litHi: '#ffe7b8',
  vest: '#ff7a1a',
  skin: '#b5835f',
  cloth: '#2d333c',
  green: '#24402d',
  greenL: '#34593e',
  wood: '#7b5536',
  woodL: '#a2734a',
  rope: '#c4cbd3',
  dark: '#15171b',
};

/* ---------- shared ids (gradients / patterns live in one hidden svg) ---------- */

const Uid = createContext('fa');
const useUrl = () => {
  const u = useContext(Uid);
  return (name: string) => `url(#${u}-${name})`;
};

const Defs: React.FC<{ u: string }> = ({ u }) => (
  <svg className="fa-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      {/* floodlight cone, drawn along +x from the lamp */}
      <linearGradient id={`${u}-beam`}>
        <stop offset="0" stopColor="#ffe9bf" stopOpacity="0.42" />
        <stop offset="0.45" stopColor="#ffe2a8" stopOpacity="0.12" />
        <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${u}-beam-down`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe9bf" stopOpacity="0.34" />
        <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${u}-shade`}>
        <stop offset="0" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.38" />
      </linearGradient>
      <radialGradient id={`${u}-pool`}>
        <stop offset="0" stopColor="#ffd59a" stopOpacity="0.3" />
        <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-glow`}>
        <stop offset="0" stopColor="#fff0d0" stopOpacity="0.9" />
        <stop offset="0.3" stopColor="#ffb760" stopOpacity="0.35" />
        <stop offset="1" stopColor="#ffb760" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-red`}>
        <stop offset="0" stopColor="#ff6a5a" stopOpacity="0.75" />
        <stop offset="1" stopColor="#ff3b30" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-cyan`}>
        <stop offset="0" stopColor="#7fdcff" stopOpacity="0.45" />
        <stop offset="1" stopColor="#7fdcff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${u}-glass`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2b3b4c" />
        <stop offset="0.5" stopColor="#18222d" />
        <stop offset="1" stopColor="#11171e" />
      </linearGradient>
      <linearGradient id={`${u}-facade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#474e58" />
        <stop offset="1" stopColor="#2c3137" />
      </linearGradient>
      <linearGradient id={`${u}-room`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffcf86" stopOpacity="0.55" />
        <stop offset="1" stopColor="#c9773a" stopOpacity="0.28" />
      </linearGradient>
      <linearGradient id={`${u}-water`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1b2833" />
        <stop offset="1" stopColor="#0b1015" />
      </linearGradient>
      <linearGradient id={`${u}-pool-water`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5fd0e8" />
        <stop offset="1" stopColor="#1b6f86" />
      </linearGradient>
      {/* climbing protection screen: perforated orange sheet */}
      <pattern id={`${u}-mesh`} width="2.4" height="2.4" patternUnits="userSpaceOnUse">
        <rect width="2.4" height="2.4" fill="#df5f17" />
        <circle cx="1.2" cy="1.2" r="0.42" fill="#7d300a" />
      </pattern>
      <pattern id={`${u}-brick`} width="8" height="4" patternUnits="userSpaceOnUse">
        <rect width="8" height="4" fill="#8b4429" />
        <path d="M0 0H8M0 2H8M2 0V2M6 2V4" stroke="#4a2213" strokeWidth="0.5" />
      </pattern>
      <pattern id={`${u}-gravel`} width="7" height="4" patternUnits="userSpaceOnUse">
        <rect width="7" height="4" fill="#38332b" />
        <circle cx="1.6" cy="1.2" r="0.6" fill="#59513f" />
        <circle cx="5" cy="2.8" r="0.7" fill="#4b4536" />
        <circle cx="3.4" cy="3.4" r="0.4" fill="#655c48" />
      </pattern>
      <pattern id={`${u}-hazard`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="4" height="4" fill="#f2b600" />
        <rect width="2" height="4" fill="#17191c" />
      </pattern>
      <pattern id={`${u}-fence`} width="2.6" height="2.6" patternUnits="userSpaceOnUse">
        <path d="M0 0H2.6M0 0V2.6" stroke="#9aa3ad" strokeWidth="0.22" strokeOpacity="0.6" fill="none" />
      </pattern>
    </defs>
  </svg>
);

type ModuleProps = { name: string; w: number; children: React.ReactNode };
const Module: React.FC<ModuleProps> = ({ name, w, children }) => (
  <svg
    className={`fa-m fa-m-${name}`}
    viewBox={`0 0 ${w} ${H}`}
    style={{ aspectRatio: `${w} / ${H}` }}
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

/* ---------- drawing helpers ---------- */

const f = (n: number) => Math.round(n * 10) / 10;

/** Vertical lattice mast between x1 and x2: battens plus alternating diagonals. */
const mastLacing = (x1: number, x2: number, yTop: number, yBot: number, step: number) => {
  let d = '';
  let i = 0;
  for (let y = yBot; y > yTop + 0.01; y -= step, i += 1) {
    const yn = Math.max(yTop, y - step);
    d += `M${f(x1)} ${f(y)}H${f(x2)}`;
    d += i % 2 ? `M${f(x1)} ${f(y)}L${f(x2)} ${f(yn)}` : `M${f(x2)} ${f(y)}L${f(x1)} ${f(yn)}`;
  }
  return d;
};

/** Horizontal truss lacing between chords yA and yB, from x1 to x2 (W pattern). */
const trussLacing = (yA: number, yB: number, x1: number, x2: number, step: number) => {
  let d = '';
  let up = true;
  for (let x = x1; x < x2 - 0.01; x += step, up = !up) {
    const xn = Math.min(x2, x + step);
    d += up ? `M${f(x)} ${f(yB)}L${f(xn)} ${f(yA)}` : `M${f(x)} ${f(yA)}L${f(xn)} ${f(yB)}`;
  }
  return d;
};

/** Floodlight at (x, y) aimed `deg` clockwise from +x, with its light cone. */
const Flood: React.FC<{ x: number; y: number; deg: number; len: number; spread?: number; delay?: number }> = ({
  x,
  y,
  deg,
  len,
  spread = 14,
  delay = 0,
}) => {
  const url = useUrl();
  const h = Math.tan((spread * Math.PI) / 180) * len;
  return (
    <g transform={`translate(${x} ${y}) rotate(${deg})`}>
      <path
        className="fa-beam"
        d={`M0 -1L${f(len)} ${f(-h)}L${f(len)} ${f(h)}L0 1Z`}
        fill={url('beam')}
        style={delay ? { animationDelay: `${delay}s` } : undefined}
      />
      <rect x={-2.4} y={-1.9} width={3} height={3.8} rx={0.6} fill="#c9ced4" />
      <rect x={0.5} y={-1.5} width={0.7} height={3} fill="#fff7de" />
    </g>
  );
};

/** Soft pool of light on the ground (or any surface). */
const Pool: React.FC<{ x: number; y: number; rx: number; ry?: number }> = ({ x, y, rx, ry = 3 }) => {
  const url = useUrl();
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={url('pool')} />;
};

/** Red aircraft-warning light with a halo. */
const Avi: React.FC<{ x: number; y: number; delay?: number }> = ({ x, y, delay = 0 }) => {
  const url = useUrl();
  const style = delay ? { animationDelay: `${delay}s` } : undefined;
  return (
    <g>
      <circle className="fa-avi-halo" cx={x} cy={y} r={4.5} fill={url('red')} style={style} />
      <circle className="fa-avi" cx={x} cy={y} r={1.1} style={style} />
    </g>
  );
};

/* ---------- site worker (feet at 0,0, ~13 units tall, faces right) ---------- */

type Pose = 'stand' | 'shovel' | 'jack' | 'trowel' | 'tablet' | 'roll' | 'signal' | 'staff' | 'rake' | 'guide';

const Worker: React.FC<{ x: number; y?: number; pose?: Pose; flip?: boolean; hat?: string; className?: string }> = ({
  x,
  y = G,
  pose = 'stand',
  flip = false,
  hat = P.yel,
  className,
}) => (
  <g className={className} transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
    {/* boots + legs */}
    <path d="M-2.3 0h2v-1.1h-1.7zM.4 0h2v-1.1h-1.7z" fill="#0f1013" />
    <path d="M-1.1 -5.6-1.3 -1M1.1 -5.6 1.4 -1" stroke={P.cloth} strokeWidth={1.5} strokeLinecap="round" />
    {/* hi-vis vest with two reflective bands */}
    <path d="M-2.2 -10.2h4.4l.45 5.1h-5.3z" fill={P.vest} />
    <path d="M-2.35 -7.8h4.75M-2.45 -6.4h4.95" stroke="#ffe9b8" strokeWidth={0.55} />
    {/* head + hard hat with brim */}
    <circle cy={-11.8} r={1.5} fill={P.skin} />
    <path d="M-1.8 -12.1a1.8 1.8 0 0 1 3.6 0z" fill={hat} />
    <path d="M-2.4 -12.1h4.9" stroke={hat} strokeWidth={0.65} strokeLinecap="round" />

    {pose === 'stand' && <path d="M1.5 -9.4 1.9 -5.8" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />}
    {pose === 'signal' && (
      <g className="fa-wave">
        <path d="M1.5 -9.4 3.6 -12.6" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />
      </g>
    )}
    {pose === 'guide' && <path d="M1.5 -9.4 4.2 -10.6" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />}
    {pose === 'tablet' && (
      <g>
        <path d="M1.5 -9.2 3.5 -7.9" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />
        <rect className="fa-screen" x={3.1} y={-9.7} width={2.5} height={1.9} rx={0.3} fill="#8fe0ff" />
      </g>
    )}
    {pose === 'roll' && (
      <g>
        <path d="M1.5 -9.3 2.2 -6.9" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />
        <rect x={-0.8} y={-8.4} width={5.6} height={1.1} rx={0.55} fill="#dcecff" />
      </g>
    )}
    {pose === 'staff' && (
      <g>
        <path d="M1.5 -9.3 3.2 -8" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />
        <rect x={3.4} y={-30} width={1.2} height={30} fill="#f1f1f1" />
        <path d="M3.4 -28h1.2M3.4 -24h1.2M3.4 -20h1.2M3.4 -16h1.2M3.4 -12h1.2M3.4 -8h1.2M3.4 -4h1.2" stroke="#e0412f" strokeWidth={1.6} />
      </g>
    )}
    {pose === 'shovel' && (
      <g className="fa-dig">
        <path d="M1.5 -8.6 4.5 -5.4" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />
        <path d="M2.2 -10.8 7.8 -1.6" stroke="#8b6b4a" strokeWidth={0.8} />
        <path d="M7 -2.7 9.4 -0.4 8.4 0.8 6 -1.2z" fill={P.steelL} />
      </g>
    )}
    {pose === 'rake' && (
      <g className="fa-rake">
        <path d="M1.5 -8.8 4.4 -6.6" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />
        <path d="M2.4 -9.6 11 -0.4" stroke="#8b6b4a" strokeWidth={0.7} />
        <path d="M9.6 0h3" stroke={P.steelL} strokeWidth={0.9} />
      </g>
    )}
    {pose === 'jack' && (
      <g>
        <path d="M1.5 -8.4 3.7 -6.8" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />
        <rect x={2.6} y={-7.9} width={3.4} height={1} rx={0.4} fill="#22262c" />
        <rect x={3.5} y={-7.1} width={1.6} height={4.8} rx={0.3} fill={P.org} />
        <rect x={4} y={-2.4} width={0.6} height={2.4} fill={P.steelL} />
      </g>
    )}
    {pose === 'trowel' && (
      <g className="fa-trowel">
        <path d="M1.5 -8.6 4.7 -9.7" stroke={P.vest} strokeWidth={1.1} strokeLinecap="round" />
        <path d="M4.5 -9.9 7.2 -10.2 6.8 -9.1z" fill={P.steelL} />
      </g>
    )}
  </g>
);

/* =====================================================================
   Backdrop: hills, far city, distant cranes, near city (deterministic)
   ===================================================================== */

const BW = 3200;

/** Small seeded PRNG so the skyline is identical on every render. */
const rand = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const HILLS = (() => {
  const r = rand(5);
  let d = `M0 ${G}V138Q60 ${f(118 + r() * 10)} 140 ${f(126 + r() * 10)}`;
  for (let x = 280; x <= BW + 140; x += 140) d += `T${x} ${f(114 + r() * 26)}`;
  return `${d}V${G}Z`;
})();

type City = { body: string; caps: string; wins: string; tw: { x: number; y: number }[]; ants: string; beacons: { x: number; y: number }[] };

const city = (seed: number, minW: number, maxW: number, minH: number, maxH: number, gap: number, lit: number): City => {
  const r = rand(seed);
  const body: string[] = [];
  const caps: string[] = [];
  const wins: string[] = [];
  const tw: { x: number; y: number }[] = [];
  const ants: string[] = [];
  const beacons: { x: number; y: number }[] = [];
  let x = -6;
  while (x < BW) {
    const w = minW + r() * (maxW - minW);
    const h = minH + r() * (maxH - minH);
    const top = G - h;
    body.push(`M${f(x)} ${G}V${f(top)}H${f(x + w)}V${G}Z`);
    let peak = top;
    if (r() < 0.38) {
      peak = top - (4 + r() * 9);
      caps.push(`M${f(x + w * 0.2)} ${f(top)}V${f(peak)}H${f(x + w * 0.8)}V${f(top)}Z`);
    }
    if (h > maxH * 0.72 && r() < 0.55) {
      const ah = 7 + r() * 9;
      ants.push(`M${f(x + w / 2)} ${f(peak)}v${f(-ah)}`);
      beacons.push({ x: f(x + w / 2), y: f(peak - ah) });
    }
    for (let wy = top + 4.5; wy < G - 5; wy += 6.2) {
      for (let wx = x + 3.5; wx < x + w - 3.5; wx += 5.2) {
        const q = r();
        if (q < lit) wins.push(`M${f(wx)} ${f(wy)}h1.6v2.2h-1.6z`);
        else if (q < lit + 0.007) tw.push({ x: f(wx), y: f(wy) });
      }
    }
    x += w + gap * r();
  }
  return { body: body.join(''), caps: caps.join(''), wins: wins.join(''), tw, ants: ants.join(''), beacons };
};

const FAR = city(11, 16, 42, 16, 50, 6, 0.05);
const NEAR = city(29, 24, 60, 24, 88, 80, 0.1);

/* distant tower cranes: x, mast top, counter-jib and jib lengths */
const DCRANES = [
  { x: 330, top: 66, l: 34, r: 92 },
  { x: 1010, top: 52, l: 40, r: 118 },
  { x: 1620, top: 72, l: 30, r: 86 },
  { x: 2240, top: 58, l: 38, r: 110 },
  { x: 2880, top: 68, l: 32, r: 96 },
];

/*
 * Four stacked SVGs with the same viewBox, so each repaints on its own: the
 * large still city paths are drawn once, and only the small moving parts
 * (slewing cranes, twinkling windows, beacons) repaint as they animate.
 */
const Layer: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <svg className={`fa-backdrop ${className}`} viewBox={`0 0 ${BW} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

const Backdrop: React.FC = () => (
  <>
    <Layer>
      <path className="fa-hills" d={HILLS} />
      <path className="fa-far" d={FAR.body + FAR.caps} />
      <path className="fa-far-win" d={FAR.wins} />
    </Layer>

    <Layer className="fa-backdrop--live">
      {DCRANES.map((c, i) => (
        <g key={c.x} className="fa-dcrane" transform={`translate(${c.x} 0)`}>
          <path d={`M-2.2 ${G}V${c.top}M2.2 ${G}V${c.top}${mastLacing(-2.2, 2.2, c.top, G, 6)}M-2.2 ${c.top}L0 ${c.top - 11}L2.2 ${c.top}`} />
          <g className={`fa-slew fa-slew--${i % 3}`}>
            <path
              d={`M${-c.l} ${c.top - 1}H${c.r}M2.2 ${c.top + 2.5}H${c.r - 4}M0 ${c.top - 11}L${-c.l} ${c.top - 1}M0 ${c.top - 11}L${f(c.r * 0.66)} ${c.top - 1}${trussLacing(c.top - 1, c.top + 2.5, 2.2, c.r - 4, 5)}`}
            />
            <rect x={-c.l} y={c.top - 1} width={9} height={6} className="fa-dcrane-cw" />
            <path d={`M${f(c.r * 0.55)} ${c.top + 2.5}v${f(18 + i * 7)}`} className="fa-dcrane-rope" />
          </g>
          <circle className="fa-avi" cx={0} cy={c.top - 11.5} r={1.3} style={{ animationDelay: `${i * 0.37}s` }} />
        </g>
      ))}
    </Layer>

    <Layer>
      <path className="fa-near" d={NEAR.body + NEAR.caps} />
      <path className="fa-near-ant" d={NEAR.ants} />
      <path className="fa-near-win" d={NEAR.wins} />
    </Layer>

    <Layer className="fa-backdrop--live">
      {NEAR.tw.map((w, i) => (
        <rect key={i} className="fa-tw" x={w.x} y={w.y} width={1.6} height={2.2} style={{ animationDelay: `${-((i * 1.7) % 9)}s` }} />
      ))}
      {NEAR.beacons.map((b, i) => (
        <circle key={i} className="fa-avi fa-avi--slow" cx={b.x} cy={b.y} r={1.1} style={{ animationDelay: `${-((i * 0.53) % 2.4)}s` }} />
      ))}
    </Layer>
  </>
);

/* =====================================================================
   Hero: high-rise in construction, tower crane, rack-and-pinion hoist
   Constructions · Structural Designs
   ===================================================================== */

const STOREY = 15;
const COLS = [160, 190, 220, 250, 280, 310, 340];
const fy = (k: number) => G - k * STOREY; // top of slab k (bottom of floor k)
const DECK = fy(7); // 65: working deck behind the protection screen
const SCREEN_TOP = 60;

type Pane = { x: number; y: number; w: number; h: number; lit: boolean; anim: boolean };
const PANES: Pane[] = (() => {
  const r = rand(41);
  const out: Pane[] = [];
  for (let k = 1; k <= 4; k += 1) {
    for (let b = 0; b < 6; b += 1) {
      if (k === 4 && b >= 4) continue; // glazing not yet installed there
      out.push({ x: COLS[b] + 1.6, y: fy(k + 1) + 1.6, w: 26.8, h: STOREY - 2.4, lit: r() < 0.5, anim: r() < 0.3 });
    }
  }
  return out;
})();

const HighRise: React.FC = () => {
  const url = useUrl();
  const u = useContext(Uid);
  return (
    <Module name="tower" w={430}>
      <Pool x={132} y={G} rx={44} />
      <Pool x={384} y={G} rx={36} />

      {/* ---------- site board (left, under the counter-jib) ---------- */}
      <path d="M12 170V146M48 170V146" stroke={P.steelL} strokeWidth={1} />
      <rect x={6} y={124} width={48} height={24} rx={1} fill="#e9ecef" />
      <rect x={6} y={124} width={48} height={6} rx={1} fill={P.org} />
      <text className="fa-t fa-t-board" x={30} y={128.6}>SRV ASSOCIATES</text>
      <path d="M10 134.2h30M10 137.7h36M10 141.2h22M10 144.7h31" stroke="#9aa2ab" strokeWidth={1.1} />

      {/* ---------- building ---------- */}
      <clipPath id={`${u}-cw`}>
        <rect x={158} y={fy(5)} width={184} height={fy(1) - fy(5)} />
      </clipPath>
      <rect x={158} y={DECK} width={184} height={G - DECK} fill={url('facade')} />
      {/* ground floor lobby */}
      <rect x={160} y={fy(1)} width={180} height={STOREY} fill="#0f1317" />
      <rect className="fa-lobby" x={164} y={fy(1) + 3} width={172} height={10} fill={url('room')} />
      {/* curtain wall, floors 1-4 */}
      {PANES.map((p, i) => (
        <g key={i}>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={url('glass')} />
          {p.lit && (
            <rect
              className={p.anim ? 'fa-pane' : undefined}
              x={p.x}
              y={p.y}
              width={p.w}
              height={p.h}
              fill={url('room')}
              style={p.anim ? { animationDelay: `${-((i * 2.3) % 16)}s` } : undefined}
            />
          )}
          <path d={`M${f(p.x + p.w / 2)} ${p.y}v${p.h}M${p.x} ${f(p.y + p.h * 0.62)}h${p.w}`} stroke="#606a76" strokeWidth={0.45} />
        </g>
      ))}
      {/* light sheen sliding across the glass */}
      <g clipPath={`url(#${u}-cw)`}>
        <path className="fa-sheen" d={`M150 ${fy(1)}L178 ${fy(5)}H190L162 ${fy(1)}Z`} fill="#ffffff" opacity={0.07} />
      </g>
      {/* open bays on floor 4: dark interior, edge protection, welder */}
      <rect x={281} y={fy(5) + 1} width={58} height={STOREY - 1} fill="#0d1014" />
      <circle cx={318} cy={fy(4) - 6} r={10} fill={url('glow')} opacity={0.35} />
      <path d={`M280 ${fy(4) - 5}H342M280 ${fy(4) - 9}H342M296 ${fy(4)}V${fy(4) - 10}M326 ${fy(4)}V${fy(4) - 10}`} stroke={P.yel} strokeWidth={0.6} />
      <Worker x={306} y={fy(4)} pose="stand" flip />
      <g className="fa-weld">
        <circle cx={299.5} cy={fy(4) - 7.5} r={3.2} fill={url('glow')} />
        {[
          [-3, -2.4],
          [-1.4, -3.6],
          [1.8, -3],
          [-3.6, 0.6],
          [2.6, -0.8],
        ].map(([dx, dy], i) => (
          <circle
            key={i}
            className="fa-spark"
            cx={299.5}
            cy={fy(4) - 7.5}
            r={0.45}
            fill="#fff1b8"
            style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, animationDelay: `${i * 0.11}s` } as React.CSSProperties}
          />
        ))}
      </g>
      {/* columns + slab edges */}
      <path d={COLS.map((x) => `M${x} ${G}V${fy(5)}`).join('')} stroke={P.conL} strokeWidth={2.4} />
      {[1, 2, 3, 4, 5].map((k) => (
        <g key={k}>
          <rect x={156} y={fy(k) - 1.2} width={188} height={2.4} fill={P.slab} />
          <rect x={156} y={fy(k) + 1.2} width={188} height={0.9} fill="#000" opacity={0.25} />
        </g>
      ))}
      {/* branded hoarding along the ground floor */}
      <rect x={154} y={158} width={192} height={12} fill="#1d2127" />
      <rect x={154} y={158} width={192} height={2} fill={P.org} />
      <rect x={154} y={167.6} width={192} height={2.4} fill={url('hazard')} />
      <path d="M186 160v7.6M218 160v7.6M282 160v7.6M314 160v7.6" stroke="#2f343b" strokeWidth={0.6} />
      <text className="fa-t fa-t-hoard" x={250} y={165.6}>SRV ASSOCIATES</text>

      {/* crew on the working deck, mostly hidden by the screen */}
      <path d={COLS.map((x) => `M${x} ${DECK}V${DECK - 13}`).join('')} stroke="#b06c3c" strokeWidth={0.7} />
      <Worker x={300} y={DECK} pose="stand" />
      <Worker x={268} y={DECK} pose="signal" flip />

      {/* ---------- tower crane ---------- */}
      <rect x={60} y={164} width={36} height={6} fill={P.conD} />
      <rect x={60} y={164} width={36} height={1} fill={P.conL} />
      <path d="M71 164V34M85 164V34" stroke={P.yel} strokeWidth={1.5} />
      <path d={mastLacing(71, 85, 34, 164, 10)} stroke={P.yelD} strokeWidth={0.75} fill="none" />
      {/* climbing frame + slewing unit */}
      <path d="M68 34V50H88V34M68 42H88" stroke={P.yel} strokeWidth={0.8} fill="none" />
      <rect x={66} y={29} width={24} height={5} rx={0.6} fill="#262a30" stroke={P.yel} strokeWidth={0.6} />
      {/* apex + pendants */}
      <path d="M71 29L78 6L85 29M73.5 21H82.5M75.6 14H80.4" stroke={P.yel} strokeWidth={1.2} fill="none" />
      <path d="M78 6L15 19M78 6L232 17M78 6L364 17" stroke="rgba(255,255,255,0.3)" strokeWidth={0.5} />
      {/* jib */}
      <path d="M85 24H420M90 17H416M85 24L90 17M416 17L420 24" stroke={P.yel} strokeWidth={1.2} fill="none" />
      <path d="M85 24H420" stroke={P.yel} strokeWidth={1.7} />
      <path d={trussLacing(17, 24, 90, 416, 9)} stroke={P.yelD} strokeWidth={0.75} fill="none" />
      <rect x={150} y={17.8} width={58} height={5.6} fill={P.org} />
      <text className="fa-t fa-t-jib" x={179} y={21.9}>SRV ASSOCIATES</text>
      {/* counter-jib: deck, rail, counterweights, winch */}
      <path d="M71 25H14M71 19H16M16 19V25M28 19V25M40 19V25M52 19V25M64 19V25" stroke={P.yel} strokeWidth={0.8} fill="none" />
      <path d="M71 25H14" stroke={P.yel} strokeWidth={1.6} />
      {[25.5, 30.4, 35.3, 40.2].map((y) => (
        <rect key={y} x={15} y={y} width={18} height={4.6} fill={P.con} stroke="#191c20" strokeWidth={0.4} />
      ))}
      <text className="fa-t fa-t-cw" x={24} y={34}>SRV</text>
      <rect x={38} y={19.5} width={16} height={5.5} rx={0.6} fill="#22262c" />
      <circle cx={46} cy={22.2} r={1.9} fill="none" stroke={P.steelL} strokeWidth={0.6} />
      {/* operator cab */}
      <circle className="fa-cab-glow" cx={92} cy={30} r={8} fill={url('glow')} />
      <rect x={86} y={25.5} width={11.5} height={10} rx={1.2} fill={P.yel} />
      <rect x={88.4} y={27.2} width={7.4} height={4.8} rx={0.5} fill="#bfe6fa" opacity={0.6} />
      <Avi x={78} y={5} />
      <Avi x={420} y={16.5} delay={0.4} />
      <Avi x={14.5} y={17.5} delay={0.8} />

      {/* pick-up point: beam stack on sleepers + riggers */}
      <rect x={104} y={169} width={6} height={1} fill="#4a3a2a" />
      <rect x={144} y={169} width={6} height={1} fill="#4a3a2a" />
      <rect x={102} y={165} width={50} height={4} fill={P.orgD} />
      <path d="M102 165.8H152M102 168.2H152" stroke="#6e2e08" strokeWidth={0.5} />
      <Worker x={100} pose="guide" />
      <Worker x={156} pose="signal" flip />

      {/* trolley + hoist ropes + hook block + steel beam (18s cycle) */}
      <g className="fa-hoist">
        <rect x={122} y={24} width={12} height={4} rx={0.6} fill={P.yel} />
        <circle cx={124.6} cy={24.6} r={1} fill="#1a1d21" />
        <circle cx={131.4} cy={24.6} r={1} fill="#1a1d21" />
        <g className="fa-swing">
          <rect className="fa-rope" x={125.7} y={28} width={0.6} height={115} fill={P.rope} />
          <rect className="fa-rope" x={129.7} y={28} width={0.6} height={115} fill={P.rope} />
          <g className="fa-hookblock">
            <rect x={123.5} y={143} width={9} height={4.2} rx={1} fill={P.yel} />
            <rect x={123.5} y={144.6} width={9} height={0.8} fill="#1a1d21" opacity={0.5} />
            <path d="M128 147.2v2.4a1.5 1.5 0 1 1-1.5 1.5" stroke="#cfd5dc" strokeWidth={0.75} fill="none" />
            <g className="fa-load">
              <path d="M128 150.4L113.5 161M128 150.4L142.5 161" stroke={P.rope} strokeWidth={0.45} />
              <rect x={110} y={161} width={36} height={4} fill={P.org} />
              <path d="M110 161.8H146M110 164.2H146" stroke={P.orgD} strokeWidth={0.5} />
            </g>
          </g>
        </g>
      </g>

      {/* climbing protection screen wrapping the top two floors */}
      <rect x={154} y={SCREEN_TOP} width={192} height={fy(5) + 1 - SCREEN_TOP} fill={url('mesh')} />
      <path d={[184, 214, 244, 274, 304, 334].map((x) => `M${x} ${SCREEN_TOP}V${fy(5) + 1}`).join('')} stroke="#8c360b" strokeWidth={0.6} />
      <rect x={154} y={SCREEN_TOP - 1} width={192} height={1.6} fill="#ff9a4d" />
      <rect x={154} y={fy(5)} width={192} height={1.4} fill="#6d2a08" />
      <text className="fa-t fa-t-screen" x={250} y={83.5}>SRV</text>
      <text className="fa-t fa-t-screen-sub" x={250} y={90.6}>ASSOCIATES</text>

      {/* the far side of the block falls into shade */}
      <rect x={300} y={SCREEN_TOP - 1} width={46} height={G - SCREEN_TOP - 11} fill={url('shade')} />
      {/* rack-and-pinion hoist on the right face */}
      <path d="M348 170V58M352 170V58" stroke={P.steelL} strokeWidth={0.8} />
      <path d={mastLacing(348, 352, 58, 170, 5)} stroke={P.steel} strokeWidth={0.5} fill="none" />
      <path d={`M342 ${fy(2)}H348M342 ${fy(4)}H348M342 ${fy(6)}H348`} stroke={P.steelL} strokeWidth={0.8} />
      <rect x={342} y={161} width={26} height={9} fill={url('fence')} stroke={P.steelL} strokeWidth={0.5} />
      <g className="fa-cage">
        <rect x={352.5} y={157.6} width={11} height={12.4} rx={0.5} fill="#262b32" stroke={P.yel} strokeWidth={0.6} />
        <rect x={354} y={159.4} width={8} height={8.6} fill={url('room')} />
        <rect x={352.5} y={157.6} width={11} height={12.4} fill={url('fence')} />
        <circle className="fa-beacon" cx={358} cy={156.6} r={1} />
      </g>

      {/* generator with exhaust */}
      <rect x={368} y={155} width={30} height={15} rx={1} fill="#27332e" />
      <path d="M372 158v9M375 158v9M378 158v9M381 158v9" stroke="#3b4a43" strokeWidth={0.7} />
      <rect x={386} y={158} width={9} height={6} rx={0.5} fill="#1c2420" />
      <circle cx={390.5} cy={161} r={0.8} fill="#4cff8a" className="fa-led" />
      <path d="M394 155v-6" stroke={P.steelL} strokeWidth={1.1} />
      <circle className="fa-exhaust" cx={394} cy={147} r={1.8} fill="#9aa3ad" />
      <circle className="fa-exhaust fa-exhaust--b" cx={394} cy={147} r={1.6} fill="#9aa3ad" />

      {/* lighting mast */}
      <path d="M414 170V80" stroke={P.steelL} strokeWidth={1.4} />
      <path d="M410 170L414 160L418 170" stroke={P.steelL} strokeWidth={0.8} fill="none" />
      <rect x={405} y={77} width={18} height={2.2} fill={P.steel} />
      <Flood x={408} y={81.5} deg={163} len={170} spread={11} />
      <Flood x={418} y={81.5} deg={118} len={90} spread={13} delay={1.3} />

      {/* crane mast floodlights on the facade */}
      <Flood x={87} y={60} deg={21} len={214} spread={17} delay={0.6} />
      <Pool x={262} y={88} rx={78} ry={24} />
    </Module>
  );
};

/* =====================================================================
   Batching plant · Constructions (concrete supply)
   ===================================================================== */

const BatchingPlant: React.FC = () => {
  const url = useUrl();
  return (
    <Module name="plant" w={200}>
      <Pool x={60} y={G} rx={46} />
      {/* aggregate bins on legs */}
      <path d="M10 170V152M28 170V152M46 170V152" stroke={P.steelL} strokeWidth={1} />
      <path d="M6 132H50V146L44 152H12L6 146Z" fill={P.conD} stroke={P.steelL} strokeWidth={0.6} />
      <path d="M8 132Q14 124 20 132Q27 122 34 132Q41 125 48 132Z" fill={url('gravel')} />
      <path d="M20 132V146M34 132V146" stroke="#20242a" strokeWidth={0.7} />
      {/* inclined conveyor up to the mixer tower */}
      <path d="M44 150L110 60" stroke={P.steel} strokeWidth={3.4} strokeLinecap="round" />
      <path className="fa-belt" d="M44.6 148.6L110.4 58.6" stroke="#a5865a" strokeWidth={1.6} strokeDasharray="2.4 4" strokeLinecap="round" />
      <path d="M60 128V170M76 106V170M92 84V170M60 150L76 128M76 150L92 106" stroke={P.steel} strokeWidth={0.8} />
      {/* mixer tower: frame, clad mixer house, discharge chute */}
      <path d="M98 170V52M140 170V52M98 52H140M98 130H140M98 130L140 170M140 130L98 170" stroke={P.steelL} strokeWidth={1} fill="none" />
      <rect x={96} y={74} width={46} height={40} fill={P.con} />
      <path d="M100 74V114M104 74V114M108 74V114M112 74V114M116 74V114M120 74V114M124 74V114M128 74V114M132 74V114M136 74V114" stroke="#2f343b" strokeWidth={0.5} />
      <rect x={104} y={82} width={14} height={8} rx={0.6} fill={url('room')} />
      <rect x={96} y={72} width={46} height={2.4} fill={P.slab} />
      <path d="M112 114L114 124H124L126 114Z" fill={P.conD} stroke={P.steelL} strokeWidth={0.5} />
      <path d="M96 52V44H142V52M96 48H142" stroke={P.yel} strokeWidth={0.7} fill="none" />
      <text className="fa-t fa-t-plant" x={119} y={103}>SRV</text>
      {/* twin cement silos with ladder cages */}
      {[148, 174].map((x, i) => (
        <g key={x}>
          <path d={`M${x + 3} 170V126M${x + 21} 170V126M${x + 3} 146L${x + 21} 160M${x + 21} 146L${x + 3} 160`} stroke={P.steelL} strokeWidth={0.9} fill="none" />
          <path d={`M${x} 112L${x + 12} 128L${x + 24} 112Z`} fill={P.conD} />
          <rect x={x} y={40} width={24} height={72} fill={url('facade')} />
          <path d={`M${x} 40Q${x + 12} 31 ${x + 24} 40Z`} fill={P.con} />
          <path d={`M${x} 58H${x + 24}M${x} 76H${x + 24}M${x} 94H${x + 24}`} stroke="#262a30" strokeWidth={0.6} />
          <rect x={x + 18} y={44} width={0.6} height={66} fill={P.steelL} />
          <path d={`M${x + 17} 46h3M${x + 17} 50h3M${x + 17} 54h3M${x + 17} 58h3M${x + 17} 62h3M${x + 17} 66h3`} stroke={P.steel} strokeWidth={0.4} />
          <circle className={`fa-puff${i ? ' fa-puff--b' : ''}`} cx={x + 9} cy={33} r={2.4} fill="#a3abb4" />
        </g>
      ))}
      <path d="M150 124L136 104M176 124L162 120L140 108" stroke={P.steelL} strokeWidth={1.4} fill="none" />
      <text className="fa-t fa-t-silo" x={160} y={68}>SRV</text>
      <path d="M140 40H198M140 36H198" stroke={P.yel} strokeWidth={0.7} />
      <Flood x={97} y={70} deg={148} len={86} spread={14} delay={0.9} />
      <Worker x={30} pose="tablet" />
    </Module>
  );
};

/* =====================================================================
   Piling rig (skid mounted drop hammer) · Constructions (foundations)
   ===================================================================== */

const PileRig: React.FC = () => (
  <Module name="pile" w={130}>
    <Pool x={52} y={G} rx={34} />
    {/* skid + power pack */}
    <rect x={20} y={163} width={92} height={7} rx={1} fill={P.conD} stroke={P.steelL} strokeWidth={0.6} />
    <rect x={70} y={144} width={36} height={19} rx={1.2} fill={P.org} />
    <rect x={70} y={144} width={36} height={4} rx={1.2} fill="#ff8c43" />
    <path d="M76 151v9M79 151v9M82 151v9M85 151v9" stroke={P.orgD} strokeWidth={0.7} />
    <rect x={90} y={151} width={11} height={7} rx={0.6} fill="#1f2328" />
    <path d="M102 144v-6" stroke={P.steelL} strokeWidth={1.1} />
    <circle className="fa-exhaust" cx={102} cy={136} r={1.8} fill="#9aa3ad" />
    <circle className="fa-exhaust fa-exhaust--b" cx={102} cy={136} r={1.5} fill="#9aa3ad" />
    {/* leader mast + backstay */}
    <path d="M46 163V10M54 163V10" stroke={P.yel} strokeWidth={1.4} />
    <path d={mastLacing(46, 54, 10, 163, 8)} stroke={P.yelD} strokeWidth={0.7} fill="none" />
    <path d="M54 42L90 144M54 46L84 144" stroke={P.yel} strokeWidth={1} />
    <rect x={43} y={5} width={14} height={5} rx={1} fill={P.yel} />
    <circle cx={50} cy={7.5} r={1.6} fill="#1a1d21" />
    <Avi x={50} y={3} delay={0.2} />
    {/* pile being driven */}
    <rect x={47.4} y={84} width={5.2} height={86} fill={P.con} />
    <rect x={47.4} y={84} width={1.2} height={86} fill={P.conL} />
    {/* drop hammer on its cable */}
    <g className="fa-hammer">
      <rect x={49.7} y={10} width={0.6} height={52} fill={P.rope} />
      <rect x={44} y={62} width={12} height={22} rx={1.2} fill={P.org} />
      <rect x={44} y={67} width={12} height={1.6} fill={P.orgD} />
      <rect x={44} y={77} width={12} height={1.6} fill={P.orgD} />
    </g>
    {/* impact dust + ground ripple */}
    <ellipse className="fa-ripple" cx={50} cy={170} rx={14} ry={2.2} fill="none" stroke="#c9b48c" strokeWidth={0.6} />
    <g className="fa-dust">
      <circle cx={42} cy={166} r={3.2} fill="#9aa3ad" opacity={0.4} />
      <circle cx={58} cy={166} r={3.6} fill="#9aa3ad" opacity={0.35} />
      <circle cx={50} cy={163} r={2.6} fill="#9aa3ad" opacity={0.35} />
    </g>
    <Flood x={56} y={30} deg={112} len={120} spread={12} delay={1.6} />
    <Worker x={28} pose="signal" />
    <Worker x={118} pose="tablet" flip />
  </Module>
);

/* =====================================================================
   Site office: Architecture · Structural Designs · 2D & 3D Designs ·
   3D Walkthrough
   ===================================================================== */

const SiteOffice: React.FC = () => {
  const url = useUrl();
  return (
    <Module name="studio" w={210}>
      <Pool x={150} y={G} rx={50} />
      {/* blocks */}
      {[16, 70, 124].map((x) => (
        <rect key={x} x={x} y={166} width={10} height={4} fill={P.conD} />
      ))}
      {/* two stacked portacabins */}
      {[134, 100].map((y) => (
        <g key={y}>
          <rect x={10} y={y} width={130} height={32} rx={1} fill={url('facade')} />
          <path d={Array.from({ length: 32 }, (_, i) => `M${12 + i * 4} ${y + 2}v28`).join('')} stroke="#262b31" strokeWidth={0.5} />
          <rect x={8} y={y - 1} width={134} height={2.4} rx={0.6} fill={P.slab} />
        </g>
      ))}
      {/* roof: lightbox sign + water tank */}
      <path d="M26 98V92M76 98V92" stroke={P.steelL} strokeWidth={0.8} />
      <rect className="fa-sign" x={16} y={84} width={70} height={9} rx={1} fill={P.org} />
      <text className="fa-t fa-t-sign" x={51} y={90.6}>SRV ASSOCIATES</text>
      <rect x={104} y={86} width={20} height={13} rx={2.2} fill="#191b1f" />
      <path d="M104 90h20M104 94h20" stroke="#2b2f35" strokeWidth={0.7} />
      <rect x={110} y={84} width={8} height={2.4} rx={1} fill="#191b1f" />

      {/* upper office: blueprint drawing itself on the big screen */}
      <rect x={17} y={105} width={76} height={22} rx={1} fill="#0e1116" />
      <rect x={18.5} y={106.5} width={73} height={19} fill="#163050" />
      <path d="M24 107V125M38 107V125M52 107V125M66 107V125M80 107V125M19 112H91M19 120H91" stroke="rgba(150,200,255,0.12)" strokeWidth={0.4} />
      <g fill="none" stroke="#c4e4ff" strokeWidth={0.65} strokeLinejoin="round">
        <path className="fa-draw fa-draw--1" pathLength={1} d="M26 122V113L40 108L54 113V122Z" />
        <path className="fa-draw fa-draw--2" pathLength={1} d="M31 122V117H36V122M42 114H49V118H42Z" />
        <path className="fa-draw fa-draw--3" pathLength={1} d="M60 122V110M70 122V110M80 122V110M58 112H82M58 117H82M60 117L70 112M70 117L80 112" />
        <path className="fa-draw fa-draw--4" pathLength={1} d="M26 124.2H54M26 123.2V125.2M54 123.2V125.2M58 124.2H82M58 123.2V125.2M82 123.2V125.2" stroke={P.org} />
      </g>
      <rect className="fa-screen-glow" x={14} y={103} width={82} height={26} fill={url('cyan')} />
      {/* upper door + lamp */}
      <rect x={122} y={106} width={12} height={26} rx={0.6} fill="#1a1e24" />
      <circle cx={131.6} cy={120} r={0.6} fill={P.steelL} />
      <circle cx={128} cy={103.4} r={5} fill={url('glow')} opacity={0.55} />
      <circle cx={128} cy={103.4} r={1} fill={P.litHi} />

      {/* lower office: 3D model turning on a screen, desk lamp */}
      <rect x={17} y={139} width={64} height={22} rx={1} fill="#0e1116" />
      <rect x={18.5} y={140.5} width={61} height={19} fill="#101820" />
      <g className="fa-turn">
        <path
          d="M41 154L49 157L57 154L49 151ZM41 145L49 148L57 145L49 142ZM41 145V154M49 148V157M57 145V154M49 142V151M41 149.5L49 152.5L57 149.5M53 143.5V139.5L56 140.8V144.8"
          fill="none"
          stroke="#6fd3ff"
          strokeWidth={0.55}
          strokeLinejoin="round"
        />
      </g>
      <g transform="translate(49 156.5) scale(1 0.3)">
        <circle r={14} fill="none" stroke="rgba(111,211,255,0.35)" strokeWidth={0.9} strokeDasharray="2 2" />
        <g className="fa-orbit">
          <circle cx={14} cy={0} r={2.4} fill={P.org} />
        </g>
      </g>
      <rect x={86} y={139} width={26} height={22} rx={1} fill="#0e1116" />
      <rect x={87.5} y={140.5} width={23} height={19} fill={url('room')} />
      <path d="M92 152h12M98 152l-3-6h-3" stroke="#3a2a1c" strokeWidth={0.8} fill="none" />
      {/* lower door */}
      <rect x={120} y={140} width={12} height={26} rx={0.6} fill="#1a1e24" />
      <circle cx={129.6} cy={154} r={0.6} fill={P.steelL} />

      {/* AC outdoor unit with spinning fan */}
      <rect x={141} y={108} width={10} height={9} rx={0.6} fill="#c9ced4" />
      <g className="fa-fan">
        <circle cx={146} cy={112.5} r={3} fill="#3a4049" />
        <path d="M146 110v5M143.5 112.5h5" stroke="#9aa3ad" strokeWidth={0.7} />
      </g>

      {/* external stair + landing */}
      <rect x={140} y={131.4} width={24} height={2} fill={P.steel} />
      <path d="M164 131.4L196 170M158 131.4V170M164 124V131.4M140 124H164" stroke={P.steelL} strokeWidth={0.9} fill="none" />
      <path d="M164 124L196 163" stroke={P.steelL} strokeWidth={0.6} />
      <path
        d={Array.from({ length: 8 }, (_, i) => {
          const t = (i + 1) / 9;
          return `M${f(164 + 32 * t - 3)} ${f(131.4 + 38.6 * t)}h4`;
        }).join('')}
        stroke={P.steelL}
        strokeWidth={0.9}
      />
      <Worker x={150} y={131.4} pose="tablet" hat="#f4f4f4" />
      <Worker x={186} pose="roll" hat="#f4f4f4" flip />
    </Module>
  );
};

/* =====================================================================
   Highway embankment in section + survey · Survey Works · Civil and Structural Consultant
   ===================================================================== */

const RD = 140; // finished road level
const BASE = 147; // top of the base course still being laid
const LAYERS = [
  { y: 140, h: 3, fill: '#1c1e22', label: 'BC', paved: true },
  { y: 143, h: 4, fill: '#292b30', label: 'DBM', paved: true },
  { y: 147, h: 5, fill: '#47443c', label: 'WMM', paved: false },
  { y: 152, h: 6, fill: 'gravel', label: 'GSB', paved: false },
  { y: 158, h: 12, fill: '#3b2f23', label: 'SUBGRADE', paved: false },
];
const xL = (y: number) => f(30 - (y - RD)); // 1:1 side slopes
const xR = (y: number) => f(262 + (y - BASE));

const Highway: React.FC = () => {
  const url = useUrl();
  return (
    <Module name="survey" w={290}>
      {/* embankment cut open like a drawing section; paved up to x 150 */}
      {LAYERS.map((l) => (
        <path
          key={l.y}
          d={
            l.paved
              ? `M${xL(l.y)} ${l.y}H150V${l.y + l.h}H${xL(l.y + l.h)}Z`
              : `M${xL(l.y)} ${l.y}H${xR(l.y)}L${xR(l.y + l.h)} ${l.y + l.h}H${xL(l.y + l.h)}Z`
          }
          fill={l.fill === 'gravel' ? url('gravel') : l.fill}
        />
      ))}
      <path d={`M150 ${BASE}V${RD}`} stroke="#121417" strokeWidth={0.6} />
      <path d={`M${xL(RD)} ${RD}H150`} stroke="#5a6069" strokeWidth={0.5} />
      {LAYERS.map((l) => (
        <text key={l.label} className="fa-t fa-t-layer" x={36} y={f(l.y + l.h / 2 + 0.95)}>
          {l.label}
        </text>
      ))}
      <path d="M33 141.5h-3M33 145h-3" stroke="rgba(255,255,255,0.25)" strokeWidth={0.3} />
      {/* culvert pipe in section */}
      <circle cx={118} cy={163.6} r={4.8} fill="#7c8590" />
      <circle cx={118} cy={163.6} r={3.5} fill="#0f1114" />
      {/* section marker A */}
      <path d={`M14 ${RD + 2}V128`} stroke="rgba(255,255,255,0.45)" strokeWidth={0.5} />
      <circle cx={14} cy={124.6} r={3.4} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={0.5} />
      <text className="fa-t fa-t-mark" x={14} y={126}>A</text>

      {/* street lights on the finished carriageway */}
      {[40, 128].map((x, i) => (
        <g key={x}>
          <Pool x={x + 8} y={RD} rx={24} ry={2.4} />
          <path d={`M${x} ${RD}V98Q${x} 95 ${x + 4} 95H${x + 8}`} stroke={P.steelL} strokeWidth={1} fill="none" />
          <path className="fa-beam" d={`M${x + 6} 96.4L${x - 6} ${RD}H${x + 22}L${x + 10} 96.4Z`} fill={url('beam-down')} style={{ animationDelay: `${i * 1.3}s` }} />
          <rect x={x + 5} y={94.6} width={6} height={1.8} rx={0.5} fill={P.litHi} />
        </g>
      ))}
      {/* green direction board */}
      <path d={`M66 ${RD}V122M90 ${RD}V122`} stroke={P.steelL} strokeWidth={0.9} />
      <rect x={58} y={106} width={40} height={17} rx={1.2} fill="#0f6b3a" stroke="#e9ecef" strokeWidth={0.6} />
      <text className="fa-t fa-t-road" x={78} y={112.4}>NH 16</text>
      <text className="fa-t fa-t-road-sub" x={78} y={118.6}>VISAKHAPATNAM</text>
      <path d="M62 120.6h3M62 120.6l1.2-1M62 120.6l1.2 1" stroke="#fff" strokeWidth={0.5} fill="none" />

      {/* crew raking the fresh asphalt */}
      <Worker x={108} y={RD} pose="rake" />
      <path d={`M144 ${RD}l2.6-8 2.6 8z`} fill={P.org} />
      <rect x={144.6} y={RD - 4.4} width={4} height={1.1} fill="#fff" />

      {/* men-at-work sign where the paving stops */}
      <path d={`M156 ${BASE}V126`} stroke={P.steelL} strokeWidth={0.8} />
      <path d="M156 113.6L163.4 126.4H148.6Z" fill="#f4f4f4" stroke="#e0412f" strokeWidth={1.1} strokeLinejoin="round" />
      <path d="M155 124.6l1.2-3.4 1.6 1.4M156 120.2v-1" stroke="#15171b" strokeWidth={0.7} fill="none" strokeLinecap="round" />

      {/* plate compactor working the base course */}
      <g className="fa-compact">
        <g>
          <rect x={170} y={BASE - 3.1} width={11} height={3.1} rx={0.4} fill={P.steel} />
          <rect x={171.6} y={BASE - 8.9} width={8} height={5.8} rx={0.8} fill={P.org} />
          <circle cx={175.6} cy={BASE - 6.1} r={1.4} fill="#22262c" />
          <path d={`M172 ${BASE - 7.5}L164 ${BASE - 13.1}`} stroke="#22262c" strokeWidth={0.8} />
        </g>
        <Worker x={161} y={BASE} pose="guide" />
      </g>

      {/* total station on tripod sighting the levelling staff */}
      <path d={`M198 ${BASE}L202 134M210 ${BASE}L206 134M204 ${BASE}V134`} stroke={P.steelL} strokeWidth={0.7} />
      <rect x={200.4} y={128} width={7.2} height={6} rx={0.8} fill={P.yel} />
      <rect x={202.2} y={129.4} width={3.6} height={2.4} rx={0.4} fill="#1d2b33" />
      <circle cx={208.2} cy={130.6} r={1} fill="#1d2b33" />
      <path className="fa-laser" d="M209 130.6H237.6" stroke="#ff4b3a" strokeWidth={0.55} strokeDasharray="2 1.6" />
      <circle className="fa-ping" cx={238} cy={130.6} r={2.4} fill="none" stroke="#ff4b3a" strokeWidth={0.5} />
      <Worker x={193} y={BASE} pose="tablet" hat="#f4f4f4" />
      <Worker x={234.6} y={BASE} pose="staff" flip />

      {/* barrier with flashing lamps at the end of the works */}
      <path d={`M248 ${BASE}V138M260 ${BASE}V138`} stroke={P.steelL} strokeWidth={0.8} />
      <rect x={245} y={136.8} width={18} height={4} fill={url('hazard')} />
      <circle className="fa-lamp" cx={247} cy={135} r={1.3} />
      <circle className="fa-lamp fa-lamp--b" cx={261} cy={135} r={1.3} />
    </Module>
  );
};

/* =====================================================================
   Villa: Elevations · Interior Designs · Landscape · Vastu Consultant
   ===================================================================== */

const CLAD = Array.from({ length: 12 }, (_, i) => i);

const Villa: React.FC = () => {
  const url = useUrl();
  return (
    <Module name="villa" w={300}>
      {/* plinth, lawn, pool with underwater light */}
      <rect x={0} y={166} width={300} height={4} fill="#1f3326" />
      <rect x={66} y={163} width={176} height={7} fill="#3a3934" />
      <rect x={244} y={163.6} width={52} height={6.4} fill={url('pool-water')} opacity={0.85} />
      <ellipse className="fa-poolglow" cx={270} cy={160} rx={34} ry={10} fill={url('cyan')} />
      <path className="fa-ripple-line" d="M248 165h8M262 166.6h10M278 165h9" stroke="#c9f3ff" strokeWidth={0.5} strokeLinecap="round" />

      {/* coconut palms (Vizag coast) swaying */}
      {[
        { x: 18, h: 52, lean: -5, d: 0 },
        { x: 40, h: 40, lean: 4, d: 1.4 },
      ].map((t) => (
        <g key={t.x}>
          <path d={`M${t.x} 166Q${t.x + t.lean * 0.4} ${166 - t.h / 2} ${t.x + t.lean} ${166 - t.h}`} stroke="#6b5139" strokeWidth={2} fill="none" />
          <g className="fa-palm" style={{ transformOrigin: `${t.x + t.lean}px ${166 - t.h}px`, animationDelay: `${-t.d}s` }}>
            {[-150, -115, -70, -35, -5, 30].map((a) => {
              const rad = (a * Math.PI) / 180;
              const ex = t.x + t.lean + Math.cos(rad) * 15;
              const ey = 166 - t.h + Math.sin(rad) * 7 + 6;
              const cx = t.x + t.lean + Math.cos(rad) * 8;
              const cy = 166 - t.h + Math.sin(rad) * 9 - 2;
              return <path key={a} d={`M${t.x + t.lean} ${166 - t.h}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`} stroke={P.greenL} strokeWidth={1.8} fill="none" strokeLinecap="round" />;
            })}
          </g>
        </g>
      ))}
      {/* garden shrubs + bollard lights */}
      <path d="M50 166a6 4 0 0 1 12 0zM226 166a7 4.6 0 0 1 14 0z" fill={P.green} />
      {[60, 236].map((x) => (
        <g key={x}>
          <Pool x={x} y={166} rx={10} ry={2.4} />
          <rect x={x - 0.8} y={160.6} width={1.6} height={5.4} fill="#2c3036" />
          <rect x={x - 0.8} y={160.6} width={1.6} height={1.4} fill={P.litHi} />
        </g>
      ))}
      {/* vastu compass on its pedestal: needle settles on north */}
      <rect x={74} y={152} width={4} height={11} fill="#4a4740" />
      <circle cx={76} cy={146} r={6.4} fill="#16181c" stroke="#d9a63a" strokeWidth={0.8} />
      <path d="M76 140.4v1.4M76 150.2v1.4M70.4 146h1.4M80.2 146h1.4" stroke="#d9a63a" strokeWidth={0.6} />
      <text className="fa-t fa-t-n" x={76} y={138.6}>N</text>
      <g className="fa-needle">
        <path d="M76 141.4L77.1 146L76 146.7L74.9 146Z" fill={P.org} />
        <path d="M76 150.6L77.1 146L76 145.3L74.9 146Z" fill="#c9cfd6" />
      </g>

      {/* ground floor: lit living room behind glass, door, timber louvres */}
      <rect x={84} y={134} width={154} height={29} fill="#1a1e23" />
      <rect x={88} y={136} width={90} height={27} fill={url('glass')} />
      <rect className="fa-room" x={88} y={136} width={90} height={27} fill={url('room')} />
      <path d="M100 163v-6h24v6M99 157v-3h26v3" fill="#7b5536" />
      <rect x={130} y={140} width={13} height={9} fill="#c9653c" opacity={0.9} />
      <path d="M154 163v-13M151 150h6" stroke="#d8c9a8" strokeWidth={0.6} />
      <g className="fa-pendant">
        <path d="M118 136v8" stroke="#d8d2c4" strokeWidth={0.4} />
        <path d="M115 146.4L118 143.6L121 146.4Z" fill={P.yel} />
        <circle className="fa-bulb" cx={118} cy={147.4} r={2.6} fill="#ffd27a" />
      </g>
      <path d="M164 163l-2-5h6l-2 5z" fill={P.wood} />
      <circle cx={165} cy={155.6} r={3} fill={P.greenL} />
      <path d="M106 136v27M124 136v27M142 136v27M160 136v27" stroke="#59626d" strokeWidth={0.6} />
      <rect x={182} y={138} width={14} height={25} fill={P.woodL} />
      <circle cx={193} cy={151} r={0.7} fill="#e9d9b8" />
      <rect x={200} y={136} width={36} height={27} fill={url('room')} opacity={0.75} />
      <path d={Array.from({ length: 10 }, (_, i) => `M${201.6 + i * 3.6} 136v27`).join('')} stroke={P.wood} strokeWidth={1.8} />

      {/* cantilevered upper floor */}
      <rect x={66} y={132} width={190} height={2.6} fill="#c9ccd0" />
      <rect x={70} y={100} width={182} height={32} fill="#262b31" />
      <rect x={76} y={118} width={96} height={12} fill={url('glass')} />
      <rect className="fa-room fa-room--b" x={76} y={118} width={96} height={12} fill={url('room')} />
      <path d="M100 118v12M124 118v12M148 118v12" stroke="#59626d" strokeWidth={0.6} />
      {/* bedroom with vertical fins + glass balcony */}
      <rect x={178} y={118} width={70} height={12} fill={url('room')} opacity={0.6} />
      <path d={Array.from({ length: 9 }, (_, i) => `M${180 + i * 8} 117v14`).join('')} stroke="#9aa3ad" strokeWidth={1.2} />
      <rect x={176} y={124} width={86} height={8} fill="#9fd8ff" opacity={0.14} />
      <path d="M176 124H262" stroke="#cfe9f7" strokeWidth={0.5} opacity={0.6} />
      {/* elevation cladding fixed panel by panel */}
      {CLAD.map((i) => (
        <rect
          key={i}
          className="fa-panel"
          x={72 + i * 14.6}
          y={102.4}
          width={13.8}
          height={13.6}
          fill={i % 4 === 1 ? '#8a5a3c' : '#5d6570'}
          stroke="#16181c"
          strokeWidth={0.3}
          style={{ animationDelay: `${i * 0.55}s` }}
        />
      ))}
      {/* roof: slab edge, solar array, pergola */}
      <rect x={64} y={97.6} width={194} height={2.6} fill="#c9ccd0" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${80 + i * 17} 97.6l4-7h12l-4 7z`} fill="#1d2f4a" stroke="#4d6b91" strokeWidth={0.4} />
      ))}
      <path d="M186 97.6V86M246 97.6V86M182 86H252" stroke={P.woodL} strokeWidth={1.4} />
      <path d={Array.from({ length: 8 }, (_, i) => `M${188 + i * 8} 84.6v2.8`).join('')} stroke={P.woodL} strokeWidth={1} />
      <path d="M196 97.6a5 4 0 0 1 10 0zM232 97.6a5 4 0 0 1 10 0z" fill={P.green} />

      {/* building-maintenance cradle on the facade */}
      <path d="M254 97.6V90H268" stroke={P.yel} strokeWidth={1.1} fill="none" />
      <rect className="fa-cradle-rope" x={257.7} y={90} width={0.5} height={14} fill={P.rope} />
      <rect className="fa-cradle-rope" x={266.7} y={90} width={0.5} height={14} fill={P.rope} />
      <g className="fa-cradle">
        <rect x={254} y={104} width={16} height={4.4} fill={P.yel} />
        <path d="M254 100.6H270" stroke={P.yel} strokeWidth={0.6} />
        <Worker x={260} y={104} pose="trowel" flip />
      </g>
    </Module>
  );
};

/* =====================================================================
   RC frame with brick infill, built in stages · Constructions
   ===================================================================== */

const COURSE = Array.from({ length: 7 }, (_, i) => i);

const Masonry: React.FC = () => {
  const url = useUrl();
  return (
    <Module name="bricks" w={232}>
      <Pool x={150} y={G} rx={54} />
      <rect x={10} y={164} width={200} height={6} fill={P.conD} />
      {/* ground floor bays: plastered + painted | brick | brick going up */}
      <rect x={24} y={134} width={56} height={30} fill="#5d5a52" />
      <rect x={38} y={141} width={26} height={14} fill={url('glass')} />
      <rect className="fa-pane" x={38} y={141} width={26} height={14} fill={url('room')} />
      <path d="M51 141v14M38 148h26" stroke="#2f3237" strokeWidth={0.6} />
      <rect x={84} y={134} width={56} height={30} fill={url('brick')} />
      <rect x={144} y={142} width={56} height={22} fill={url('brick')} />
      {COURSE.map((i) => (
        <rect
          key={i}
          className="fa-brick"
          x={144.3 + i * 8}
          y={140}
          width={7.4}
          height={1.8}
          fill="#a5552f"
          style={{ animationDelay: `${i * 0.6}s` }}
        />
      ))}
      {/* first floor: brick | half brick | open bay on props */}
      <rect x={24} y={100} width={56} height={30} fill={url('brick')} />
      <rect x={84} y={114} width={56} height={16} fill={url('brick')} />
      <path d="M156 130V100M172 130V100M188 130V100" stroke="#6b6458" strokeWidth={0.6} />
      {/* RC frame on top */}
      <path d="M22 164V96M82 164V96M142 164V96M202 164V96" stroke={P.conL} strokeWidth={4} />
      <rect x={18} y={130} width={188} height={4} fill={P.slab} />
      <rect x={18} y={96} width={188} height={4} fill={P.slab} />
      <path d="M22 96V86M82 96V86M142 96V86M202 96V86" stroke="#b06c3c" strokeWidth={0.7} />

      {/* scaffold + mason on the lift */}
      <path d="M150 164V106M178 164V106M206 164V106M146 140H210M146 118H210M150 164L178 140M178 164L206 140" stroke={P.steelL} strokeWidth={0.8} fill="none" />
      <rect x={146} y={140} width={64} height={1.8} fill={P.woodL} />
      <rect x={146} y={118} width={64} height={1.8} fill={P.woodL} />
      <Worker x={170} y={140} pose="trowel" flip />
      <rect x={186} y={136.6} width={8} height={3.4} fill="#a5552f" />
      <path d="M154 140l1.4-3h6l1.4 3z" fill="#4b5563" />
      <Flood x={206} y={108} deg={160} len={70} spread={16} delay={0.8} />

      {/* gin-wheel hoist with bucket */}
      <path d="M206 106H226" stroke={P.steelL} strokeWidth={1} />
      <circle cx={224} cy={108} r={1.8} fill="none" stroke={P.steelL} strokeWidth={0.8} />
      <rect className="fa-bucket-rope" x={225.6} y={110} width={0.5} height={48} fill={P.rope} />
      <g className="fa-bucket">
        <path d="M222 158h7.6l-1 5.4h-5.6z" fill={P.org} />
      </g>

      {/* drum mixer turning */}
      <path d="M8 170l4-10M24 170l-4-10" stroke={P.steelL} strokeWidth={1} />
      <g className="fa-drum">
        <circle cx={16} cy={153} r={8} fill={P.org} />
        <path d="M10.4 147.4L21.6 158.6M8.4 153H23.6M16 145.4V160.6" stroke={P.orgD} strokeWidth={1.2} />
      </g>
      <circle cx={16} cy={153} r={2.6} fill="#1d2025" />
      <Worker x={36} pose="shovel" />
    </Module>
  );
};

/* =====================================================================
   Bridge with launching gantry over the river · Civil and Structural Consultant
   ===================================================================== */

const PIERS = [70, 190, 310, 430];
const SEGS = [0, 1, 2, 3];
const LAMPS = [40, 100, 160, 220];

const Bridge: React.FC = () => {
  const url = useUrl();
  return (
    <Module name="bridge" w={460}>
      {/* river with drifting highlights + lamp reflections */}
      <rect x={0} y={156} width={460} height={14} fill={url('water')} />
      <g className="fa-waves">
        {Array.from({ length: 46 }, (_, i) => (
          <path key={i} d={`M${i * 20 - 460} ${i % 2 ? 160.5 : 165}h${i % 3 ? 7 : 11}`} stroke="#3b5566" strokeWidth={0.7} strokeLinecap="round" />
        ))}
        {Array.from({ length: 46 }, (_, i) => (
          <path key={`b${i}`} d={`M${i * 20} ${i % 2 ? 160.5 : 165}h${i % 3 ? 7 : 11}`} stroke="#3b5566" strokeWidth={0.7} strokeLinecap="round" />
        ))}
      </g>
      {LAMPS.map((x, i) => (
        <path key={x} className="fa-reflect" d={`M${x + 3} 158v1.6M${x + 3} 161.4v1.8M${x + 3} 165v1.4M${x + 3} 168v1`} stroke="#ffcf86" strokeWidth={1.6} style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
      {/* abutment */}
      <path d="M0 86H12V156L0 170Z" fill={P.conD} />
      {/* piers + pile caps + ripples */}
      {PIERS.map((x, i) => (
        <g key={x}>
          <rect x={x - 6} y={106} width={12} height={58} fill={P.con} />
          <rect x={x + 1} y={106} width={5} height={58} fill={P.conD} />
          <path d={`M${x - 12} 100H${x + 12}L${x + 8} 106H${x - 8}Z`} fill={P.conL} />
          <rect x={x - 12} y={163} width={24} height={4} fill={P.conD} />
          <ellipse className="fa-ring" cx={x} cy={165} rx={16} ry={1.6} fill="none" stroke="#5d7a8c" strokeWidth={0.5} style={{ animationDelay: `${-i * 0.9}s` }} />
          <path d={`M${x - 8} 98h4v2h-4zM${x + 4} 98h4v2h-4z`} fill="#1b1e22" />
        </g>
      ))}
      {/* finished box-girder deck, parapet, lamps */}
      <rect x={0} y={88} width={316} height={10} fill={url('facade')} />
      <path d={Array.from({ length: 10 }, (_, i) => `M${12 + i * 30} 88v10`).join('')} stroke="#23272c" strokeWidth={0.6} />
      <rect x={0} y={86} width={316} height={2.4} fill={P.slab} />
      <rect x={0} y={82.6} width={316} height={3.4} fill="#596069" />
      {LAMPS.map((x) => (
        <g key={x}>
          <Pool x={x + 3} y={86} rx={16} ry={2.2} />
          <path d={`M${x} 82.6V66H${x + 4}`} stroke={P.steelL} strokeWidth={0.8} fill="none" />
          <circle cx={x + 4} cy={67} r={4.5} fill={url('glow')} opacity={0.7} />
          <rect x={x + 2.6} y={65.6} width={3} height={1.4} rx={0.4} fill={P.litHi} />
        </g>
      ))}
      {/* segments of the last span, placed one per trip (24s) */}
      {SEGS.map((k) => (
        <g key={k} className={`fa-seg fa-seg--${k}`}>
          <rect x={316 + k * 28} y={88} width={27.6} height={10} fill={url('facade')} />
          <rect x={316 + k * 28} y={86} width={27.6} height={2.4} fill={P.slab} />
        </g>
      ))}
      {/* launching gantry */}
      <path d="M250 50H456M250 62H456M262 62V86M322 62V86M434 62V100" stroke={P.yel} strokeWidth={1.3} fill="none" />
      <path d={trussLacing(50, 62, 250, 456, 8)} stroke={P.yelD} strokeWidth={0.7} fill="none" />
      <rect x={284} y={41} width={20} height={9} rx={1} fill={P.yel} />
      <rect x={287} y={43} width={7} height={4} rx={0.4} fill="#1d2b33" />
      <circle className="fa-beacon" cx={300} cy={40} r={1} />
      <Avi x={456} y={48} delay={0.5} />
      <g className="fa-carriage">
        <rect x={263} y={61} width={26} height={4.4} rx={0.8} fill={P.org} />
        <circle cx={267} cy={61.4} r={1} fill="#1a1d21" />
        <circle cx={285} cy={61.4} r={1} fill="#1a1d21" />
      </g>
      <g className="fa-segload">
        <path d="M268 44V70M284 44V70" stroke={P.rope} strokeWidth={0.5} />
        <rect x={262} y={70} width={27.6} height={10} fill={url('facade')} />
        <rect x={262} y={68} width={27.6} height={2.4} fill={P.slab} />
      </g>
      <Worker x={232} y={82.6} pose="signal" />
      <Worker x={296} y={82.6} pose="guide" flip />
    </Module>
  );
};

/* =====================================================================
   Scene
   ===================================================================== */

/*
 * The scene's ~120 CSS animations run on SVG elements, which the browser can't
 * hand to the GPU: every frame restyles and repaints the scene on the main
 * thread. To keep that affordable this clock owns their timing:
 *   - it advances them FPS times a second instead of on every display frame
 *     (the motions are slow, so 30 fps reads the same and costs half); on
 *     phones, where the strip is small and only two or three worksites fit,
 *     it runs at PHONE_FPS;
 *   - it stops while the scene is off-screen or the tab is hidden;
 *   - under Data Saver it never starts: the wrapper gets data-still and CSS
 *     shows the finished frame (as for reduced motion).
 */
const FPS = 30;
const PHONE_FPS = 20;
const PHONE_QUERY = '(max-width: 767px)';

const wantsStill = () => prefersLightData();
const frameMs = () => 1000 / (window.matchMedia(PHONE_QUERY).matches ? PHONE_FPS : FPS);

function useSceneClock(rootRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Scene time only advances while running, so a paused scene resumes where it left off.
    let sceneTime = 0;
    let lastWall = 0;
    let timer = 0;
    let frame = 0;
    let inView = false;
    let stepMs = frameMs();
    const start = new WeakMap<Animation, { base: number; at: number }>();
    // CSS cancels an animation when its module is hidden; setting a time would revive it.
    const cancelled = new WeakSet<Animation>();
    let anims: Animation[] = [];

    // CSS creates animations as modules appear (resize), so collect them again when needed.
    const collect = () => {
      anims = root.getAnimations({ subtree: true });
      for (const a of anims) {
        if (start.has(a)) continue;
        a.addEventListener('cancel', () => cancelled.add(a), { once: true });
        a.pause();
        start.set(a, { base: Number(a.currentTime ?? 0), at: sceneTime });
      }
    };

    const apply = () => {
      frame = 0;
      for (const a of anims) {
        const s = start.get(a);
        // (reading playState here would force a style recalc per animation)
        if (s && !cancelled.has(a)) a.currentTime = s.base + (sceneTime - s.at);
      }
    };

    const tick = () => {
      const now = performance.now();
      sceneTime += Math.min(now - lastWall, 250); // no jump after a stall
      lastWall = now;
      if (!frame) frame = requestAnimationFrame(apply);
      timer = window.setTimeout(tick, stepMs);
    };

    const stop = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      timer = 0;
      frame = 0;
    };

    const update = () => {
      const still = wantsStill();
      root.toggleAttribute('data-still', still);
      const run = !still && inView && !document.hidden;
      if (run && !timer) {
        collect();
        lastWall = performance.now();
        tick();
      } else if (!run && timer) {
        stop();
      }
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        stepMs = frameMs();
        update();
        if (timer) collect();
      }, 200);
    };

    const io = new IntersectionObserver(
      (entries) => {
        // one element observed: the last entry is its latest state
        inView = entries[entries.length - 1].isIntersecting;
        update();
      },
      { rootMargin: '100px 0px' },
    );
    io.observe(root);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('resize', onResize);
    update();

    return () => {
      stop();
      io.disconnect();
      window.clearTimeout(resizeTimer);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('resize', onResize);
    };
  }, [rootRef]);
}

const FooterScene: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = `fa-${useId().replace(/:/g, '')}`;
  useSceneClock(rootRef);

  return (
    <Uid.Provider value={uid}>
      <div className="footer-animation-wrapper" ref={rootRef} aria-hidden="true" data-still="">
        <Defs u={uid} />
        <div className="fa-haze" />
        <Backdrop />
        <div className="fa-ground" />
        <div className="fa-sites">
          <BatchingPlant />
          <PileRig />
          <SiteOffice />
          <HighRise />
          <Highway />
          <Villa />
          <Masonry />
          <Bridge />
        </div>
      </div>
    </Uid.Provider>
  );
};

export default FooterScene;
