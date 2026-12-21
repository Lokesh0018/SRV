import { useRef } from 'react';
import { gsap } from '../../lib/scrollTrigger';
import { useMotionScene } from '../../hooks/useMotionScene';
import './FloatingProps.css';

export type FloatingProp = {
  src: string;
  /** positions the prop (top/left/width/tilt) in the host section's CSS */
  className: string;
  /** total drift in vh over the scroll; positive drifts up, negative down */
  travel: number;
  /** total turn in degrees over the same scroll, added to the CSS tilt */
  turn: number;
};

type FloatingPropsProps = {
  /** pass a module-level array so the scene is built once */
  props: FloatingProp[];
  /**
   * 'spot' (default): each prop is scrubbed while its own spot crosses the
   * screen, sitting on that spot at mid-screen and drifting half its travel
   * either side, so it stays in the part of a long section it belongs to.
   * 'section': every prop moves across the whole section's scroll, starting
   * on its spot, for sections about a screen tall. Content after the layer
   * is lifted above it.
   */
  mode?: 'spot' | 'section';
  /** extra class on the layer, for page-specific opacity or masking */
  className?: string;
};

const SCRUB = { start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true } as const;

/*
 * Construction props (cones, helmet, tape…) floating behind a section's
 * content, scrubbed with scroll. Place the layer as the first child of a
 * position: relative section that clips its overflow.
 */
export default function FloatingProps({ props, mode = 'spot', className }: FloatingPropsProps) {
  const root = useRef<HTMLDivElement>(null);

  // triggers are created only once the section nears the screen
  useMotionScene(
    root,
    (el) => {
      const spots = el.querySelectorAll<HTMLElement>(':scope > .fp-prop');
      spots.forEach((spot, i) => {
        const { travel, turn } = props[i];
        if (mode === 'section') {
          gsap.to(spot, {
            y: `${-travel}vh`,
            rotation: `+=${turn}`,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, ...SCRUB },
          });
          return;
        }
        gsap.fromTo(
          spot.firstElementChild,
          { y: `${travel / 2}vh`, rotation: -turn / 2 },
          {
            y: `${-travel / 2}vh`,
            rotation: turn / 2,
            ease: 'none',
            // the static spot is the trigger, so the moving image never
            // shifts its own start and end points
            scrollTrigger: { trigger: spot, ...SCRUB },
          },
        );
      });
    },
    { lazy: true, deps: [props, mode] },
  );

  const layerClass = ['fp-layer', `fp-layer--${mode}`, className].filter(Boolean).join(' ');
  return (
    <div ref={root} className={layerClass} aria-hidden="true">
      {props.map(({ src, className }) => (
        <span key={className} className={`fp-prop ${className}`}>
          <img src={src} alt="" loading="lazy" decoding="async" />
        </span>
      ))}
    </div>
  );
}
