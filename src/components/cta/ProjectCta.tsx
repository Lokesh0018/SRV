import React, { useLayoutEffect, useRef } from 'react';
import { useOffscreenPause } from '../../hooks/useOffscreenPause';
import { Link } from 'react-router';
import { ArrowRight, Clock, Mail, Phone } from 'lucide-react';
import { gsap } from '../../lib/scrollTrigger';
import { playOnEnter } from '../../lib/reveal';
import { CONTACT } from '../../data/contact';
import AboutScrollObjects, { type ScrollObject } from '../about/AboutScrollObjects';
import imgCones from '../../assets/construction-cones.webp';
import imgHelmet from '../../assets/construction-helmet.webp';
import './ProjectCta.css';

const CONTACT_HREF = '/contact';
const SERVICES_HREF = '/services';

/* Scroll-driven props, same motion as the home page's "Who we are" section. */
const OBJECTS: ScrollObject[] = [
  { src: imgCones, className: 'aso-cta-cones', y: '35vh', rotation: 30 },
  { src: imgHelmet, className: 'aso-cta-helmet', y: '-40vh', rotation: -25 },
];

const weekdayHours = CONTACT.hours[0];
const shortDays = weekdayHours.days.replace('Monday', 'Mon').replace('Saturday', 'Sat');

/* ---- site geometry (SVG user units, landscape viewBox 0 0 720 380) ---- */
const GROUND = 372;
// Mast lattice: zig-zag bracing between the rails (x 70 / 96), plus ring ties.
const MAST_BRACING = Array.from({ length: 13 }, (_, i) => `${i % 2 ? 96 : 70},${362 - i * 24}`).join(' ');
const MAST_RINGS = [314, 266, 218, 170, 122];
// Jib lattice between top chord (y 48) and bottom chord (y 62).
const JIB_LACING = Array.from({ length: 26 }, (_, i) => `${96 + i * 24},${i % 2 ? 48 : 62}`).join(' ');
const COUNTER_LACING = '20,62 32,48 44,62 56,48 70,62';
// Faint city skyline behind the site.
const SKYLINE =
  'M0 372V318H40V296H78V326H130V282H168V310H214V290H262V322H300V270H338V300H390V286H436V316H480V300H520V292H566V312H612V280H660V306H720V372Z';
// Building under construction: 4 floors, the top one still being framed.
const FLOOR_H = 34;
const COLS = [520, 560, 600, 640, 680];
const FLOORS = [0, 1, 2, 3];
const TOP_FLOOR = FLOORS.length - 1;
const floorTop = (f: number) => GROUND - (f + 1) * FLOOR_H;

/*
 * Shared closing CTA (tower crane banner) used on About, Services and Gallery.
 * Prefix: ac-
 */
export type ProjectCtaProps = {
  /** Secondary button. Defaults to the services page; the services page itself passes another target. */
  secondaryHref?: string;
  secondaryLabel?: string;
  /** Section ground: match the background of the section above so there is no seam. */
  background?: 'surface' | 'canvas';
};

const ProjectCta: React.FC<ProjectCtaProps> = ({
  secondaryHref = SERVICES_HREF,
  secondaryLabel = 'View all services',
  background = 'surface',
}) => {
  const root = useRef<HTMLElement>(null);
  useOffscreenPause(root);
  // trolley travel loop + "hold" flag, so hovering/focusing the sign can park the crane
  const travel = useRef<gsap.core.Timeline | null>(null);
  const holding = useRef(false);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        let stopCrane: (() => void) | undefined;

        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
        const stopReveal = playOnEnter(el.querySelector('.ac-card'), tl, 88);

        tl.from('.ac-reveal', { y: 22, opacity: 0, duration: 0.55, stagger: 0.05 }, 0)
          // site set-up: ground line surveys in, skyline fades up
          .from('.ac-ground', { scaleX: 0, transformOrigin: '0% 50%', duration: 0.5, ease: 'power2.inOut' }, 0)
          .from('.ac-skyline', { opacity: 0, duration: 0.6, ease: 'none' }, 0.05)
          // crane assembles: mast rises, head + jib extend
          .from('.ac-mast', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.45, ease: 'power2.inOut' }, 0.05)
          .from('.ac-head', { opacity: 0, y: 12, duration: 0.2 }, 0.42)
          .from('.ac-jib', { scaleX: 0, svgOrigin: '83 55', duration: 0.4, ease: 'power2.inOut' }, 0.45)
          // building rises floor by floor, scaffold + level marker follow
          .from('.ac-floor', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.22, stagger: 0.08, ease: 'power2.out' }, 0.15)
          .from('.ac-scaffold', { opacity: 0, y: 10, duration: 0.3 }, 0.5)
          .from('.ac-dim', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.3, ease: 'power2.inOut' }, 0.6)
          // trolley runs out, cable lowers, sign drops onto the hook
          .from('.ac-trolley', { x: -185, duration: 0.4, ease: 'power2.inOut' }, 0.75)
          .from('.ac-cable', { scaleY: 0, transformOrigin: '50% 0%', duration: 0.25, ease: 'power1.inOut' }, 1.05)
          .from('.ac-hang', { y: -20, opacity: 0, duration: 0.4, ease: 'back.out(2.2)' }, 1.2)
          .add(() => {
            // Only the full crane scene (wide screens) hangs the sign; elsewhere it sits flat.
            if (!window.matchMedia('(min-width: 1360px)').matches) return;
            stopCrane = runCrane(el);
          });

        return () => {
          stopReveal();
          stopCrane?.();
        };
      });
    }, el);
    return () => {
      travel.current = null;
      ctx.revert();
    };

    /* Trolley shuttles along the jib (ease in, cruise, brake, dwell) carrying the
       sign; the sign is a damped pendulum driven by the trolley's acceleration,
       so it lags when the trolley pulls away, swings forward when it brakes and
       settles slowly. Positions are SVG units (viewBox 720 wide). */
    function runCrane(host: HTMLElement) {
      const scene = host.querySelector<HTMLElement>('.ac-scene');
      const trolley = host.querySelector<SVGGElement>('.ac-trolley');
      const load = host.querySelector<HTMLElement>('.ac-load');
      if (!scene || !trolley || !load) return undefined;

      let unit = scene.clientWidth / 720; // px per SVG unit
      const ro = new ResizeObserver(() => { unit = scene.clientWidth / 720; });
      ro.observe(scene);

      const setTrolleyX = gsap.quickSetter(trolley, 'x');
      const setLoadX = gsap.quickSetter(load, 'x', 'px');
      const setLoadRot = gsap.quickSetter(load, 'rotation', 'deg');

      const pos = { u: 0 };
      const ride = (u: number, duration: number) => ({ u, duration, ease: 'power2.inOut' });
      travel.current = gsap
        .timeline({ repeat: -1, delay: 0.4 })
        .to(pos, ride(-48, 3.4))
        .to(pos, ride(-48, 2)) // dwell
        .to(pos, ride(58, 4.6))
        .to(pos, ride(58, 2.4)) // dwell
        .to(pos, ride(18, 2.2))
        .to(pos, ride(18, 1.6)) // dwell
        .to(pos, ride(0, 1.6))
        .to(pos, ride(0, 2.2)); // dwell

      // pendulum: theta'' = -w^2 theta - 2 z w theta' + k a   (theta in degrees)
      const W2 = (2 * Math.PI / 2.4) ** 2;
      const K = 0.2;
      let theta = 0;
      let omega = 0;
      let prevU = 0;
      let prevV = 0;

      const tick = (_t: number, deltaMs: number) => {
        const dt = Math.min(deltaMs, 50) / 1000;
        if (dt <= 0) return;
        const v = (pos.u - prevU) / dt;
        const a = (v - prevV) / dt;
        prevU = pos.u;
        prevV = v;

        const zeta = holding.current ? 0.9 : 0.1; // settle fast while parked for reading
        const alpha = -W2 * theta - 2 * zeta * Math.sqrt(W2) * omega + K * Math.max(-60, Math.min(60, a));
        omega += alpha * dt;
        theta += omega * dt;
        theta = Math.max(-4, Math.min(4, theta));

        setTrolleyX(pos.u);
        setLoadX(pos.u * unit);
        setLoadRot(theta);
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        ro.disconnect();
        travel.current?.kill();
        travel.current = null;
      };
    }
  }, []);

  // hovering / focusing the sign brakes the trolley to a stop; leaving lets it carry on
  const hold = () => {
    holding.current = true;
    if (travel.current) gsap.to(travel.current, { timeScale: 0, duration: 0.7, ease: 'power2.out', overwrite: true });
  };
  const release = () => {
    holding.current = false;
    if (travel.current) gsap.to(travel.current, { timeScale: 1, duration: 0.9, ease: 'power2.in', overwrite: true });
  };

  return (
    <section ref={root} className={`ac ac--${background}`} aria-labelledby="ac-title">
      <AboutScrollObjects items={OBJECTS} />
      <div className="ac-wrap">
        <div className="ac-card">
          <span className="ac-hazard" aria-hidden="true" />
          <span className="ac-mark ac-mark--tl" aria-hidden="true" />
          <span className="ac-mark ac-mark--tr" aria-hidden="true" />
          <span className="ac-mark ac-mark--bl" aria-hidden="true" />
          <span className="ac-mark ac-mark--br" aria-hidden="true" />
          <span className="ac-coords" aria-hidden="true">17.69° N · 83.22° E · Site office VSKP</span>

          <div className="ac-copy">
            <span className="ac-kicker ac-reveal">
              <span className="ac-beacon" aria-hidden="true" />
              Free consultation · Visakhapatnam
            </span>
            <h2 id="ac-title" className="ac-title ac-reveal">
              Ready to start your <em>next project?</em>
            </h2>
            <p className="ac-text ac-reveal">
              Let's transform your vision into reality with expert engineering and design solutions.
            </p>
            <div className="ac-actions ac-reveal">
              <Link to={CONTACT_HREF} className="ac-btn ac-btn--primary">
                Get free consultation
                <span className="ac-btn-arrow" aria-hidden="true"><ArrowRight size={16} strokeWidth={2.5} /></span>
              </Link>
              <Link to={secondaryHref} className="ac-btn ac-btn--ghost">
                {secondaryLabel}
              </Link>
            </div>
          </div>

          {/* construction scene: tower crane carrying the contact sign over the site */}
          <div className="ac-scene">
            <svg className="ac-crane" viewBox="0 0 720 380" aria-hidden="true" focusable="false">
              <path d={SKYLINE} className="ac-skyline" />
              <line x1="0" y1={GROUND} x2="720" y2={GROUND} className="ac-ground" />

              {/* building under construction */}
              <g className="ac-building">
                {FLOORS.map((f) => {
                  const top = floorTop(f);
                  const done = f < TOP_FLOOR;
                  return (
                    <g key={f} className="ac-floor">
                      {done && <rect x="520" y={top} width="160" height={FLOOR_H} className="ac-floor-bay" />}
                      {done &&
                        COLS.slice(0, -1).map((x, b) => (
                          <rect
                            key={x}
                            x={x + 7}
                            y={top + 9}
                            width="26"
                            height="15"
                            rx="1"
                            className="ac-win"
                            style={{ animationDelay: `${((f * 5 + b * 3) % 9) * 0.9}s` }}
                          />
                        ))}
                      {COLS.map((x) => (
                        <line key={x} x1={x} y1={top + FLOOR_H} x2={x} y2={top} className="ac-column" />
                      ))}
                      {done ? (
                        <line x1="514" y1={top} x2="686" y2={top} className="ac-slab" />
                      ) : (
                        COLS.map((x) => <line key={x} x1={x} y1={top} x2={x} y2={top - 9} className="ac-rebar" />)
                      )}
                    </g>
                  );
                })}
                {/* welding sparks on the top floor */}
                <g className="ac-sparks">
                  <circle cx="600" cy={floorTop(TOP_FLOOR) + 4} r="7" className="ac-spark-glow" />
                  <circle cx="600" cy={floorTop(TOP_FLOOR) + 4} r="1.8" className="ac-spark" />
                  <circle cx="606" cy={floorTop(TOP_FLOOR) + 1} r="1.1" className="ac-spark ac-spark--b" />
                  <circle cx="595" cy={floorTop(TOP_FLOOR) + 9} r="1" className="ac-spark ac-spark--c" />
                </g>
              </g>

              {/* scaffold on the building's flank */}
              <g className="ac-scaffold">
                <line x1="690" y1={GROUND} x2="690" y2={floorTop(TOP_FLOOR)} className="ac-pole" />
                <line x1="702" y1={GROUND} x2="702" y2={floorTop(TOP_FLOOR)} className="ac-pole" />
                {FLOORS.map((f) => {
                  const top = floorTop(f);
                  return (
                    <g key={f}>
                      <line x1="686" y1={top} x2="706" y2={top} className="ac-pole" />
                      <line x1="690" y1={top + FLOOR_H} x2="702" y2={top} className="ac-brace" />
                    </g>
                  );
                })}
              </g>

              {/* level marker */}
              <g className="ac-dim">
                <line x1="714" y1={GROUND} x2="714" y2={floorTop(TOP_FLOOR)} />
                <line x1="709" y1={GROUND} x2="719" y2={GROUND} />
                <line x1="709" y1={floorTop(TOP_FLOOR)} x2="719" y2={floorTop(TOP_FLOOR)} />
                <text x="718" y={floorTop(TOP_FLOOR) - 7} className="ac-dim-text">+13.60 M</text>
              </g>

              {/* mast, slewing ring and cab */}
              <g className="ac-mast">
                <rect x="56" y="364" width="68" height="8" rx="1.5" className="ac-fill-dark" />
                <line x1="70" y1="66" x2="70" y2="364" className="ac-steel" />
                <line x1="96" y1="66" x2="96" y2="364" className="ac-steel" />
                <polyline points={MAST_BRACING} className="ac-lace" />
                {MAST_RINGS.map((y) => (
                  <line key={y} x1="70" y1={y} x2="96" y2={y} className="ac-lace" />
                ))}
                <rect x="64" y="60" width="38" height="6" rx="1" className="ac-fill-dark" />
                <rect x="96" y="66" width="32" height="24" rx="3" className="ac-fill-yellow" />
                <rect x="103" y="71" width="18" height="9" rx="1.5" className="ac-glass" />
                <line x1="100" y1="85" x2="124" y2="85" className="ac-cab-trim" />
              </g>

              {/* tower head + aviation light */}
              <g className="ac-head">
                <polyline points="70,48 83,10 96,48" className="ac-steel" />
                <line x1="83" y1="10" x2="83" y2="48" className="ac-lace" />
                <circle cx="83" cy="7" r="3" className="ac-avi" />
              </g>

              {/* jib, counter-jib, pendants, counterweights, load plate */}
              <g className="ac-jib">
                <line x1="83" y1="10" x2="704" y2="48" className="ac-tie" />
                <line x1="83" y1="10" x2="400" y2="48" className="ac-tie" />
                <line x1="83" y1="10" x2="20" y2="48" className="ac-tie" />
                <line x1="20" y1="48" x2="704" y2="48" className="ac-steel" />
                <line x1="96" y1="62" x2="704" y2="62" className="ac-steel" />
                <line x1="20" y1="62" x2="70" y2="62" className="ac-steel" />
                <line x1="704" y1="48" x2="704" y2="62" className="ac-steel" />
                <line x1="20" y1="48" x2="20" y2="62" className="ac-steel" />
                <polyline points={JIB_LACING} className="ac-lace" />
                <polyline points={COUNTER_LACING} className="ac-lace" />
                {[22, 36, 50].map((x) => (
                  <rect key={x} x={x} y="62" width="13" height="22" rx="1" className="ac-counterweight" />
                ))}
                <text x="42.5" y="77" className="ac-cw-text">SRV</text>
                <rect x="560" y="62" width="46" height="12" rx="1.5" className="ac-fill-yellow" />
                <text x="583" y="71" className="ac-plate-text">MAX 8 T</text>
                <circle cx="704" cy="45" r="2.6" className="ac-avi ac-avi--tip" />
              </g>

              {/* trolley (centre x 325) */}
              <g className="ac-trolley">
                <rect x="313" y="62" width="24" height="8" rx="1.5" className="ac-fill-yellow" />
                <circle cx="318" cy="62" r="2.2" className="ac-fill-dark" />
                <circle cx="332" cy="62" r="2.2" className="ac-fill-dark" />
              </g>
            </svg>

            {/* the load: cable + hook + slings + sign (HTML so the links are real) */}
            <div className="ac-load" onMouseEnter={hold} onMouseLeave={release} onFocus={hold} onBlur={release}>
              <span className="ac-cable" aria-hidden="true" />
              <div className="ac-hang">
                <span className="ac-hook" aria-hidden="true" />
                <svg className="ac-slings" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <line x1="50" y1="0" x2="6" y2="20" />
                  <line x1="50" y1="0" x2="94" y2="20" />
                </svg>

                <aside className="ac-board" aria-label="Talk to the engineer">
                  <span className="ac-bolt ac-bolt--tl" aria-hidden="true" />
                  <span className="ac-bolt ac-bolt--tr" aria-hidden="true" />
                  <span className="ac-bolt ac-bolt--bl" aria-hidden="true" />
                  <span className="ac-bolt ac-bolt--br" aria-hidden="true" />

                  <span className="ac-board-label">Talk to the engineer</span>
                  <p className="ac-board-name">{CONTACT.founder}</p>
                  <p className="ac-board-cred">{CONTACT.credentials}</p>
                  <ul className="ac-board-list">
                    <li>
                      <a href={CONTACT.phoneHref} className="ac-board-link">
                        <Phone size={16} strokeWidth={2.25} aria-hidden="true" />
                        {CONTACT.phoneDisplay}
                      </a>
                    </li>
                    <li>
                      <a href={`mailto:${CONTACT.email}`} className="ac-board-link">
                        <Mail size={16} strokeWidth={2.25} aria-hidden="true" />
                        <span className="ac-board-email">{CONTACT.email}</span>
                      </a>
                    </li>
                    <li className="ac-board-hours">
                      <Clock size={16} strokeWidth={2.25} aria-hidden="true" />
                      <span>{shortDays} · <span className="ac-nowrap">{weekdayHours.time}</span></span>
                    </li>
                  </ul>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectCta;
