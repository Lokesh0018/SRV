import React, { useLayoutEffect, useRef } from 'react';
import { useOffscreenPause } from '../../hooks/useOffscreenPause';
import { Check, Handshake, Lightbulb, Trophy } from 'lucide-react';
import { gsap } from '../../lib/scrollTrigger';
import { playOnEnter } from '../../lib/reveal';
import { serviceImage } from '../../data/services';
import Picture from '../Picture';
import '../../styles/AboutWhy.css';

const PILLARS = [
  { title: 'Industry Leader', text: 'Recognized as one of the leading structural engineering consultants in Visakhapatnam with a proven track record of excellence.', icon: Trophy },
  { title: 'Innovative Solutions', text: 'Leveraging latest technology and engineering methodologies to deliver optimal, cost-effective solutions.', icon: Lightbulb },
  { title: 'Trust & Integrity', text: 'Built on foundations of transparency, ethical practices, and long-lasting client relationships.', icon: Handshake },
];

const REASONS = [
  { title: 'Proven Expertise', text: 'Two decades of successful project delivery across diverse sectors' },
  { title: 'Quality Assurance', text: 'Unwavering commitment to safety standards and quality control' },
  { title: 'Client-Centric', text: 'Your vision is our priority—personalized solutions for every need' },
  { title: 'Innovation', text: 'Cutting-edge technology combined with time-tested engineering principles' },
];

const SEAL_TEXT = 'SRV ASSOCIATES • ENGINEERED WITH PRECISION • ';

const AboutWhy: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  useOffscreenPause(root);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const stops: Array<() => void> = [];
        stops.push(playOnEnter(el.querySelector('.aw-head'), gsap.from('.aw-reveal', {
          y: 28,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.08,
          paused: true,
        }), 85));
        stops.push(playOnEnter(el.querySelector('.aw-body'), gsap.from('.aw-photo', {
          clipPath: 'inset(18% 10% 18% 10% round 1.25rem)',
          duration: 1.4,
          ease: 'power3.inOut',
          paused: true,
        }), 80));
        stops.push(playOnEnter(el.querySelector('.aw-body'), gsap.from('.aw-photo img', {
          scale: 1.3,
          duration: 1.8,
          ease: 'power3.out',
          paused: true,
        }), 80));
        stops.push(playOnEnter(el.querySelector('.aw-pillars'), gsap.from('.aw-pillar, .aw-reasons', {
          y: 36,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.12,
          paused: true,
        }), 82));
        return () => stops.forEach((stop) => stop());
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="aw" aria-labelledby="aw-title">
      <div className="aw-glow" aria-hidden="true" />
      <div className="ap-container">
        <header className="aw-head">
          <div>
            <div className="ap-index aw-reveal">
              <span className="ap-index-num">02</span>
              <span className="ap-index-sep" aria-hidden="true" />
              <span>Why choose us</span>
            </div>
            <h2 id="aw-title" className="ap-h2 aw-reveal">
              Excellence in <em>Every Project</em>
            </h2>
          </div>
          <p className="aw-lede aw-reveal">
            At SRV Associates, we don't just build structures—we create lasting legacies. Our commitment to quality,
            innovation, and client satisfaction sets us apart in the industry.
          </p>
        </header>

        <div className="aw-body">
          <figure className="aw-photo">
            <Picture {...serviceImage('elevations')} sizes="(min-width: 1024px) 42vw, 100vw" alt="" loading="lazy" decoding="async" />
            <span className="aw-photo-shade" aria-hidden="true" />

            {/* rotating seal */}
            <span className="aw-seal" aria-hidden="true">
              <svg viewBox="0 0 120 120" className="aw-seal-ring">
                <defs>
                  <path id="aw-seal-path" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <text>
                  <textPath href="#aw-seal-path" textLength="289">{SEAL_TEXT}</textPath>
                </text>
              </svg>
              <span className="aw-seal-core">SRV</span>
            </span>

            <figcaption className="aw-photo-caption">
              <span className="aw-photo-kicker">Visakhapatnam</span>
              <span className="aw-photo-line">Licensed structural engineering, from foundation to finish.</span>
            </figcaption>
          </figure>

          <div className="aw-side">
            <ol className="aw-pillars">
              {PILLARS.map((p, i) => {
                const Icon = p.icon;
                return (
                  <li key={p.title} className="aw-pillar">
                    <span className="aw-pillar-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <div className="aw-pillar-body">
                      <h3>
                        <span className="aw-pillar-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.9} /></span>
                        {p.title}
                      </h3>
                      <p>{p.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="aw-reasons">
              <h3 className="aw-reasons-label">What you can count on</h3>
              <ul>
                {REASONS.map((r) => (
                  <li key={r.title}>
                    <span className="aw-check" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
                    <div>
                      <h4>{r.title}</h4>
                      <p>{r.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutWhy;
