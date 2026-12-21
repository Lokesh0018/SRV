import { useLayoutEffect, useRef } from 'react';
import { gsap, setupWhenNear } from '../lib/scrollTrigger';
import '../styles/FloatingProps.css';

export type FloatingProp = {
  src: string;
  /** positions the prop (top/left/width/tilt) in the section's CSS */
  className: string;
  /** total drift in vh while the prop crosses the screen; negative drifts down */
  travel: number;
  /** total turn in degrees over the same scroll */
  turn: number;
};

/*
 * Construction props floating behind a section's content, scrubbed with scroll
 * like the Home "Who we are" section. Each prop is driven by its own position:
 * it sits on its CSS spot when that spot is mid-screen and drifts half its
 * travel either side, so it stays in the part of the section it belongs to.
 * Pass a module-level array so the effect runs once.
 */
export default function FloatingProps({ props, className }: { props: FloatingProp[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    // triggers are created only once the section nears the screen
    return setupWhenNear(el, () => {
      const ctx = gsap.context(() => {
        gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
          el.querySelectorAll<HTMLElement>(':scope > .fp-prop').forEach((spot, i) => {
            const { travel, turn } = props[i];
            gsap.fromTo(
              spot.firstElementChild,
              { y: `${travel / 2}vh`, rotation: -turn / 2 },
              {
                y: `${-travel / 2}vh`,
                rotation: turn / 2,
                ease: 'none',
                // the static spot is the trigger, so the moving image never
                // shifts its own start and end points
                scrollTrigger: { trigger: spot, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
              },
            );
          });
        });
      }, el);
      return () => ctx.revert();
    });
  }, [props]);

  return (
    <div ref={root} className={className ? `fp-layer ${className}` : 'fp-layer'} aria-hidden="true">
      {props.map(({ src, className }) => (
        <span key={className} className={`fp-prop ${className}`}>
          <img src={src} alt="" loading="lazy" decoding="async" />
        </span>
      ))}
    </div>
  );
}
