import React, { useRef } from 'react';
import { useOffscreenPause } from '../../hooks/useOffscreenPause';
import '../../styles/MarqueeSection.css';

/**
 * Marquee — a slim dark band that sits directly under the hero.
 * Disciplines and credentials loop across the screen; a static list
 * is rendered for screen readers and for reduced-motion visitors.
 */

const ITEMS: ReadonlyArray<{ label: string; accent?: boolean }> = [
  { label: 'Constructions' },
  { label: 'Structural Designs' },
  { label: 'Civil Consultant' },
  { label: 'Architecture & 2D / 3D' },
  { label: 'Interior Designs & 3D Walkthrough' },
  { label: 'Landscape & Elevations' },
  { label: 'Survey Works' },
  { label: 'Vastu Consultant' },
  { label: '20+ Years', accent: true },
  { label: 'Based in Vizag', accent: true },
];

const Track: React.FC<{ hidden?: boolean }> = ({ hidden }) => (
  <ul className="marquee-track" aria-hidden={hidden || undefined}>
    {ITEMS.map((item) => (
      <li key={item.label} className={`marquee-item${item.accent ? ' is-accent' : ''}`}>
        <span className="marquee-mark" aria-hidden="true" />
        <span className="marquee-label">{item.label}</span>
      </li>
    ))}
  </ul>
);

const MarqueeSection: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  useOffscreenPause(root);
  return (
    <section ref={root} className="marquee-section" aria-label="What we do">
      <div className="marquee-viewport">
        <div className="marquee-rail">
          {/* first copy is read by assistive tech; the clones only fill the loop */}
          <Track />
          <Track hidden />
          <Track hidden />
        </div>
      </div>
    </section>
  );
};

export default MarqueeSection;
