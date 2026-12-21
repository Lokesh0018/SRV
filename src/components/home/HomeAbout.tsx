import React, { useRef } from 'react';
import { gsap } from '../../lib/scrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import poster from '../../assets/images/home-about.webp';
import posterAvif from '../../assets/images/home-about.avif';
import Picture from '../shared/Picture';
import FloatingProps, { type FloatingProp } from '../shared/FloatingProps';
import imgCones from '../../assets/props/cones.webp';
import imgGlasses from '../../assets/props/glasses.webp';
import imgHelmet from '../../assets/props/helmet.webp';
import imgMegaphone from '../../assets/props/megaphone.webp';
import imgVest from '../../assets/props/vest.webp';
import { useMotionScene } from '../../hooks/useMotionScene';
import './HomeAbout.css';

const stats = [
  { value: '15+', label: 'Years in practice' },
  { value: '120+', label: 'Projects delivered' },
  { value: '11', label: 'Integrated disciplines' }
];

const principles = [
  { id: '01', title: 'Precision first', text: 'Every drawing, survey and calculation is checked before a single brick is laid.' },
  { id: '02', title: 'Built to endure', text: 'We specify structures and materials for decades of use, not the next handover.' },
  { id: '03', title: 'People at the centre', text: 'Spaces are designed around the people who will live and work in them.' }
];

/* Props drift across the whole section, turning from their CSS tilt. */
const OBJECTS: FloatingProp[] = [
  { src: imgCones, className: 'about-obj-cones', travel: 70, turn: 55 },
  { src: imgGlasses, className: 'about-obj-glasses', travel: -90, turn: -55 },
  { src: imgHelmet, className: 'about-obj-helmet', travel: 50, turn: 25 },
  { src: imgMegaphone, className: 'about-obj-megaphone', travel: -100, turn: -40 },
  { src: imgVest, className: 'about-obj-vest', travel: 80, turn: 20 },
];

const HomeAbout: React.FC = () => {
  const root = useRef<HTMLElement>(null);

  // the photo drifts inside its frame; set up only once the section nears the
  // screen (it sits below the pinned hero)
  useMotionScene(root, () => {
    gsap.to('.about-media img', {
      scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true },
      yPercent: -12,
      ease: 'none'
    });
  }, { lazy: true });

  return (
    <section ref={root} id="about" className="about-section">
      <FloatingProps props={OBJECTS} mode="section" className="about-props" />
      
      <div className="about-inner">
        <div className="section-label about-reveal">
          <span className="section-label-num">01</span>
          <span className="section-label-sep" aria-hidden="true" />
          <span>Who we are</span>
        </div>

        <div className="about-head">
          <h2 className="about-heading about-reveal">
            Building the foundation<br />of tomorrow, <em>today.</em>
          </h2>
          <div className="about-content about-reveal">
            <p className="about-text">
              SRV Associates is a construction and structural engineering firm in Visakhapatnam, dedicated to shaping
              enduring environments.
              We turn visionary concepts into structural reality through precision, advanced engineering and
              considered architectural design.
            </p>
            <p className="about-subtext">
              Every project is a testament to structural integrity, craft, and the people who live and work
              within the spaces we build.
            </p>
            <a href="#contact" className="about-cta">
              Start a project <ArrowUpRight size={18} strokeWidth={2} />
            </a>
          </div>
        </div>

        <div className="about-rule" aria-hidden="true" />

        <div className="about-body">
          <figure className="about-media about-reveal">
            <Picture src={poster} avifSrcSet={posterAvif} alt="Concrete structure under construction on an SRV Associates site" loading="lazy" />
            <figcaption>
              <span className="about-media-tag">On site</span>
              Visakhapatnam, Andhra Pradesh
            </figcaption>
          </figure>

          <div className="about-aside">
            <dl className="about-stats">
              {stats.map(s => (
                <div key={s.label} className="about-stat">
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>

            <ol className="about-principles">
              {principles.map(p => (
                <li key={p.id} className="about-principle">
                  <span className="about-principle-id">{p.id}</span>
                  <div>
                    <h3 className="about-principle-title">{p.title}</h3>
                    <p className="about-principle-text">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeAbout;
