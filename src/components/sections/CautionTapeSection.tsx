import React, { useLayoutEffect, useRef } from 'react';
import { gsap, setupWhenNear } from '../../lib/scrollTrigger';
import '../../styles/CautionTapeSection.css';

// Printed legend cycles through these; 21 units = 7 full cycles, enough to cover the track
const LEGEND = ['Caution', 'SRV Associates', 'Site in progress'];
const PANEL_COUNT = 21;

type CautionTapeSectionProps = {
  /** Extra class for page-specific tweaks (e.g. background) */
  className?: string;
};

const CautionTapeSection: React.FC<CautionTapeSectionProps> = ({ className }) => {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    // triggers are created only once the tapes near the screen
    return setupWhenNear(el, () => {
      const ctx = gsap.context(() => {
        gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
          // 1. Entry unroll: ribbons draw in from opposite sides to lock into an X
          const entryTl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              end: 'top 64%',
              scrub: 0.6,
              refreshPriority: -1,
              invalidateOnRefresh: true,
            },
          });

          entryTl.fromTo(
            '.tape-band--ltr .tape-band-motion',
            { clipPath: 'inset(-40px 100% -40px 0)' },
            { clipPath: 'inset(-40px 0% -40px 0)', ease: 'none' },
            0,
          );

          entryTl.fromTo(
            '.tape-band--rtl .tape-band-motion',
            { clipPath: 'inset(-40px 0 -40px 100%)' },
            { clipPath: 'inset(-40px 0 -40px 0%)', ease: 'none' },
            0,
          );

          // 2. Scroll velocity tension (subtle flex & spring settle when scrolling fast)
          const ltrTension = gsap.quickTo('.tape-band--ltr .tape-ribbon', 'rotation', {
            duration: 0.38,
            ease: 'power3.out',
          });
          const rtlTension = gsap.quickTo('.tape-band--rtl .tape-ribbon', 'rotation', {
            duration: 0.38,
            ease: 'power3.out',
          });

          // 3. Continuous opposing counter-scroll + 1.5x parallax depth split.
          // Extended bounds + refreshPriority: -1 ensure both bands keep gliding
          // smoothly even near the top edge / navbar when scrolling down to Services.
          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: 'top bottom+=100',
              end: 'bottom top-=500',
              scrub: 0.75,
              refreshPriority: -1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const v = gsap.utils.clamp(-1, 1, self.getVelocity() / 1600);
                ltrTension(v * 0.6);
                rtlTension(-v * 0.6);
              },
            },
          });

          // Rear arm: left -> right
          scrollTl.fromTo(
            '.tape-band--ltr .tape-track',
            { xPercent: -18 },
            { xPercent: 18, ease: 'none' },
            0,
          );
          scrollTl.fromTo(
            '.tape-band--ltr .tape-band-motion',
            { y: 6 },
            { y: -6, ease: 'none' },
            0,
          );

          // Front arm: right -> left at ~1.45x speed for spatial separation
          scrollTl.fromTo(
            '.tape-band--rtl .tape-track',
            { xPercent: 26 },
            { xPercent: -26, ease: 'none' },
            0,
          );
          scrollTl.fromTo(
            '.tape-band--rtl .tape-band-motion',
            { y: -6 },
            { y: 6, ease: 'none' },
            0,
          );
        });
      }, el);
      return () => ctx.revert();
    });
  }, []);

  // Bold barricade print: a chevron stripe block, then a word, repeated.
  const renderBranding = () =>
    Array.from({ length: PANEL_COUNT }, (_, i) => (
      <div key={i} className="tape-unit" aria-hidden="true">
        <span className="tape-chevron" />
        <span className="tape-word">{LEGEND[i % LEGEND.length]}</span>
      </div>
    ));

  return (
    <section
      ref={root}
      className={className ? `caution-tape-section ${className}` : 'caution-tape-section'}
      aria-label="Site perimeter transition"
    >
      <div className="tape-x-stage" aria-hidden="true">
        <div className="tape-band tape-band--ltr">
          <div className="tape-band-motion">
            <div className="tape-ribbon">
              <span className="tape-intersection-ao" />
              <div className="tape-track">{renderBranding()}</div>
            </div>
          </div>
        </div>

        <div className="tape-band tape-band--rtl">
          <div className="tape-band-motion">
            <div className="tape-ribbon">
              <div className="tape-track">{renderBranding()}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CautionTapeSection;
