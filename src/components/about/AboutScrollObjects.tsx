import React, { useLayoutEffect, useRef } from 'react';
import { gsap, setupWhenNear } from '../../lib/scrollTrigger';
import '../../styles/AboutScrollObjects.css';

/*
 * Full-colour construction props drifting behind a section as it scrolls —
 * the same treatment as the home page's "Who we are" section (AboutSection).
 * Each object travels `y` (vh) and turns `rotation` degrees while its parent
 * section crosses the viewport. Place it as the first child of a
 * position:relative section.
 */
export interface ScrollObject {
  src: string;
  /** positioning class from AboutScrollObjects.css */
  className: string;
  /** total vertical travel, e.g. '-70vh' (up) or '90vh' (down) */
  y: string;
  /** total rotation in degrees */
  rotation: number;
}

const AboutScrollObjects: React.FC<{ items: ScrollObject[] }> = ({ items }) => {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    const section = el?.parentElement;
    if (!el || !section) return;

    // triggers are created only once the section nears the screen
    return setupWhenNear(section, () => {
      const ctx = gsap.context(() => {
        gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
          const objects = gsap.utils.toArray<HTMLElement>('.aso-obj');
          objects.forEach((obj, i) => {
            gsap.to(obj, {
              y: items[i].y,
              rotation: `+=${items[i].rotation}`,
              ease: 'none',
              scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
            });
          });
        });
      }, el);
      return () => ctx.revert();
    });
  }, [items]);

  return (
    <div ref={root} className="aso" aria-hidden="true">
      {items.map((item) => (
        <img key={item.className} src={item.src} className={`aso-obj ${item.className}`} alt="" loading="lazy" decoding="async" />
      ))}
    </div>
  );
};

export default AboutScrollObjects;
