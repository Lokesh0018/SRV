import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, setupWhenNear } from '../../lib/scrollTrigger';
import '../../styles/MeasuringTapeDivider.css';

const getMarkCount = (width: number) => Math.max(4, Math.floor(width / 108));

type MeasuringTapeDividerProps = {
  /** 'ltr' (default): housing on the left, blade unrolls rightward. 'rtl': mirrored. */
  direction?: 'ltr' | 'rtl';
};

const MeasuringTapeDivider: React.FC<MeasuringTapeDividerProps> = ({ direction = 'ltr' }) => {
  const root = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const [markCount, setMarkCount] = useState(() =>
    typeof window !== 'undefined' ? getMarkCount(window.innerWidth) : 12,
  );

  useEffect(() => {
    const clip = clipRef.current;
    if (!clip) return;

    const update = () => setMarkCount(getMarkCount(clip.clientWidth));
    update();

    const ro = new ResizeObserver(update);
    ro.observe(clip);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    // the trigger is created only once the divider nears the screen
    return setupWhenNear(el, () => {
      const ctx = gsap.context(() => {
        gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              end: 'top 28%',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });

          // Unroll the millimeter-marked steel blade across the full screen width
          tl.fromTo(
            '.mtd-blade-track',
            { xPercent: -98 },
            { xPercent: 0, ease: 'none' },
            0,
          );

          // Internal turbine spool dial inside the housing unwinds in sync
          tl.fromTo(
            '.mtd-spool-dial',
            { rotation: 0 },
            { rotation: -720, svgOrigin: '52 46', ease: 'none' },
            0,
          );
        });
      }, el);
      return () => ctx.revert();
    });
  }, []);

  // Real tape measure: 0 starts at the right end-hook and counts up toward the housing
  const marks = Array.from({ length: markCount }, (_, i) => (markCount - 1 - i) * 10);

  return (
    <div ref={root} className={`mtd-divider${direction === 'rtl' ? ' mtd-divider--rtl' : ''}`} aria-hidden="true">
      <div className="mtd-stage">
        {/* Detailed side-profile contractor measuring tape housing */}
        <div className="mtd-housing">
          <svg
            className="mtd-housing-svg"
            viewBox="0 0 112 88"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            focusable="false"
          >
            <defs>
              <linearGradient id="mtd-armor" x1="10" y1="6" x2="94" y2="82" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#35393e" />
                <stop offset="45%" stopColor="#202226" />
                <stop offset="100%" stopColor="#111214" />
              </linearGradient>
              <linearGradient id="mtd-shell" x1="20" y1="12" x2="88" y2="74" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ff8e45" />
                <stop offset="50%" stopColor="#F36A16" />
                <stop offset="100%" stopColor="#b84604" />
              </linearGradient>
              <linearGradient id="mtd-steel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9ca3af" />
                <stop offset="50%" stopColor="#52565c" />
                <stop offset="100%" stopColor="#2b2e33" />
              </linearGradient>
              <radialGradient id="mtd-screw" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#e4e4e7" />
                <stop offset="60%" stopColor="#71717a" />
                <stop offset="100%" stopColor="#27272a" />
              </radialGradient>
              <mask id="mtd-lanyard-mask">
                <rect x="0" y="0" width="112" height="88" fill="#ffffff" />
                <rect x="6.5" y="42" width="4" height="16" rx="2" fill="#000000" />
              </mask>
            </defs>

            {/* Ambient + contact floor shadow */}
            <ellipse cx="56" cy="83.5" rx="49" ry="3.2" fill="rgba(17, 17, 17, 0.16)" />
            <ellipse cx="56" cy="81.5" rx="42" ry="1.8" fill="rgba(17, 17, 17, 0.28)" />

            {/* Rear stainless-steel lanyard loop & belt-clip bracket (true transparent cutout) */}
            <path
              d="M4 44C4 39.5 7 36 11 36H15V64H10C6.5 64 4 61 4 57V44Z"
              fill="url(#mtd-steel)"
              stroke="#141517"
              strokeWidth="1"
              mask="url(#mtd-lanyard-mask)"
            />

            {/* Main over-molded rubberized armor shell */}
            <path
              d="M21 80C14 80 10 75 10 68V45C10 23 28 7 50 7H68C85.5 7 98 19.5 100.5 36.5L103 48H109V80H21Z"
              fill="url(#mtd-armor)"
            />

            {/* Top specular rim highlight */}
            <path
              d="M22 25C28 14.5 39 9 52 9H66"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Molded rubber top grip ridges */}
            <rect x="33" y="6.8" width="4.5" height="6" rx="1.5" fill="#0f1011" />
            <rect x="41" y="6.3" width="4.5" height="6.5" rx="1.5" fill="#0f1011" />
            <rect x="49" y="6.3" width="4.5" height="6.5" rx="1.5" fill="#0f1011" />
            <rect x="57" y="6.5" width="4.5" height="6.3" rx="1.5" fill="#0f1011" />
            <rect x="65" y="7.2" width="4.5" height="5.8" rx="1.5" fill="#0f1011" />

            {/* Rear grip ribs */}
            <rect x="10.2" y="48" width="4.5" height="3" rx="1" fill="#0f1011" />
            <rect x="10.2" y="54" width="4.5" height="3" rx="1" fill="#0f1011" />
            <rect x="10.2" y="60" width="4.5" height="3" rx="1" fill="#0f1011" />

            {/* Sculpted SRV orange ABS side housing plate */}
            <path
              d="M23 74C18.5 74 16 71 16 66.5V45.5C16 26.8 31 13.5 50 13.5H65C79 13.5 89.5 23 92.5 36.8L95 48V74H23Z"
              fill="url(#mtd-shell)"
              stroke="#141517"
              strokeWidth="1.4"
            />

            {/* Inner orange bevel highlight */}
            <path
              d="M18.5 45.5C18.5 28.5 32.5 16 50 16H64.5"
              stroke="rgba(255, 255, 255, 0.34)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* 4 Corner casing Torx screws */}
            {[
              [22, 68],
              [23, 35],
              [84, 30],
              [88, 69],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="2.4" fill="url(#mtd-screw)" stroke="#141517" strokeWidth="0.6" />
                <line x1={cx - 1.1} y1={cy} x2={cx + 1.1} y2={cy} stroke="#1f2023" strokeWidth="0.7" />
              </g>
            ))}

            {/* Recessed circular spool housing & knurled bezel */}
            <circle cx="52" cy="46" r="21.5" fill="#121315" stroke="#0c0d0e" strokeWidth="1.5" />
            <circle cx="52" cy="46" r="19" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="2 2" />
            <circle cx="52" cy="46" r="16.5" fill="#1b1d20" stroke="#0c0d0e" strokeWidth="1" />

            {/* Rotating internal turbine spool dial */}
            <g className="mtd-spool-dial">
              <circle cx="52" cy="46" r="13.5" fill="none" stroke="#F36A16" strokeWidth="1.8" strokeDasharray="5 3.5" />
              <path d="M52 31.5V36.5M52 55.5V60.5M37.5 46H42.5M61.5 46H66.5" stroke="#F7F6F3" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M41.8 35.8L45.3 39.3M58.7 52.7L62.2 56.2M62.2 35.8L58.7 39.3M45.3 52.7L41.8 56.2" stroke="rgba(247,246,243,0.45)" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* Center anodized hub cap & micro-hex fastener */}
            <circle cx="52" cy="46" r="6.8" fill="#F36A16" stroke="#111214" strokeWidth="1" />
            <circle cx="52" cy="46" r="3.2" fill="#161719" />
            <circle cx="52" cy="46" r="1.2" fill="#a1a1aa" />

            {/* Recessed badge text on upper shell */}
            <text
              className="mtd-badge"
              x="52"
              y="22.5"
              textAnchor="middle"
              fill="#141517"
              fontSize="4.6"
              fontWeight="800"
              letterSpacing="0.8"
              fontFamily="var(--font-mono)"
            >
              SRV · 8M
            </text>

            {/* Front slide-lock mechanism */}
            <path
              d="M87 21.5L98.5 29C100.5 30.4 101.5 32.8 100.8 35.2L99 42.5H90.5L87 21.5Z"
              fill="#121315"
              stroke="#0c0d0e"
              strokeWidth="1"
            />
            <rect x="92" y="28" width="4.5" height="9" rx="1.2" fill="#2a2d31" />
            <line x1="92.8" y1="30.5" x2="95.7" y2="30.5" stroke="#F36A16" strokeWidth="1.2" />
            <line x1="92.8" y1="33" x2="95.7" y2="33" stroke="#111214" strokeWidth="1" />
            <line x1="92.8" y1="35.2" x2="95.7" y2="35.2" stroke="#111214" strokeWidth="1" />

            {/* Precision steel exit jaws wrapping y=50..76 (top 56.818%, height 29.545%) */}
            <rect x="96" y="47.5" width="14.5" height="3" rx="1" fill="url(#mtd-steel)" stroke="#141517" strokeWidth="0.6" />
            <rect x="96" y="75.5" width="14.5" height="3" rx="1" fill="url(#mtd-steel)" stroke="#141517" strokeWidth="0.6" />
            <rect x="95" y="48.5" width="6.5" height="29" rx="1" fill="#232629" />
            <circle cx="98.2" cy="54" r="1.2" fill="#9ca3af" />
            <circle cx="98.2" cy="72" r="1.2" fill="#9ca3af" />

            {/* Heavy rubber base bumper */}
            <rect x="16" y="77.5" width="93" height="4" rx="1.5" fill="#0f1011" />
          </svg>
        </div>

        {/* Full-screen-width dual-scale steel tape blade emerging from y=50..76 */}
        <div ref={clipRef} className="mtd-blade-clip">
          <div className="mtd-blade-track">
            <span className="mtd-blade-spec">SRV · 25MM · CLASS II</span>

            <div className="mtd-blade-marks">
              {marks.map((cm) => (
                <span
                  key={cm}
                  className={`mtd-cm${cm % 20 === 0 ? ' is-major' : ''}`}
                >
                  {cm}
                </span>
              ))}
            </div>

            <span className="mtd-blade-unit">CM</span>

            {/* 3-rivet horizontal steel plate + vertical drop-claw end-hook */}
            <span className="mtd-hook-plate">
              <span className="mtd-rivet" />
              <span className="mtd-rivet" />
              <span className="mtd-rivet" />
            </span>
            <span className="mtd-hook-claw" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeasuringTapeDivider;
