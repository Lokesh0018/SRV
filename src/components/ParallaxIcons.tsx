import React, { useLayoutEffect, useRef } from 'react';
import { gsap, setupWhenNear } from '../lib/scrollTrigger';
import '../styles/ParallaxIcons.css';

interface ParallaxIconsProps {
  icons: { src: string; className: string }[];
  containerRef: any;
}

const ParallaxIcons: React.FC<ParallaxIconsProps> = ({ icons, containerRef }) => {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    const container = containerRef.current;
    if (!el || !container) return;

    // triggers are created only once the section nears the screen
    return setupWhenNear(container, () => {
      const ctx = gsap.context(() => {
        // Large screens only: on phones these icons sit mostly off-canvas and the
        // scrubbed motion competes with scrolling for the main thread.
        gsap.matchMedia().add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
          gsap.utils.toArray('.px-icon').forEach((icon: any, i) => {
            const speed = (i % 2 === 0 ? -0.3 : -0.5); // Move up at different speeds
            const rotateSpeed = (i % 2 === 0 ? 15 : -15); // Slight rotation

            gsap.to(icon, {
              y: () => window.innerHeight * speed,
              rotation: `+=${rotateSpeed}`,
              ease: 'none',
              scrollTrigger: {
                trigger: container,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.5,
              }
            });
          });
        });
      }, el);
      return () => ctx.revert();
    });
  }, [containerRef]);

  return (
    <div ref={root} className="parallax-icons" aria-hidden="true">
      {icons.map((icon, i) => (
        <img key={i} src={icon.src} alt="" className={`px-icon ${icon.className}`} loading="lazy" decoding="async" />
      ))}
    </div>
  );
};

export default ParallaxIcons;
