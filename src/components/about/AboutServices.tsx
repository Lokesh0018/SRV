import React, { useRef } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ClipboardCheck,
  Compass,
  Map as MapIcon,
  PencilRuler,
  Sofa,
} from 'lucide-react';
import { gsap } from '../../lib/scrollTrigger';
import { playOnEnter } from '../../lib/reveal';
import { SERVICES as ALL_SERVICES, serviceImage } from '../../data/services';
import Picture from '../shared/Picture';
import FloatingProps, { type FloatingProp } from '../shared/FloatingProps';
import imgGlasses from '../../assets/props/glasses.webp';
import imgMegaphone from '../../assets/props/megaphone.webp';
import imgHammer from '../../assets/props/hammer.webp';
import { useMotionScene } from '../../hooks/useMotionScene';
import './AboutServices.css';

const SERVICES_HREF = '/services';

/* Scroll-driven props, same motion as the home page's "Who we are" section. */
const OBJECTS: FloatingProp[] = [
  { src: imgGlasses, className: 'as-obj-glasses', travel: 70, turn: -35 },
  { src: imgMegaphone, className: 'as-obj-megaphone', travel: -80, turn: -50 },
  { src: imgHammer, className: 'as-obj-hammer', travel: 90, turn: 40 },
];

/* Bento order: the first tile is the large feature tile. */
const FEATURED = [
  { title: 'Structural Designs', desc: 'Licensed structural engineering, RCC analysis, and consultation for buildings of all types and scales.', icon: Building2, slug: 'structural-designs' },
  { title: 'Architecture & 2D / 3D Designs', desc: 'Creative architectural layouts, 2D floor plans, and 3D designs blending spatial flow with aesthetics.', icon: PencilRuler, slug: 'architecture' },
  { title: 'Survey Works', desc: 'Precise land surveys, topographic mapping, boundary staking, and site planning.', icon: MapIcon, slug: 'survey-works' },
  { title: 'Vastu Consultant', desc: 'Traditional Vastu principles, balanced with modern structural engineering.', icon: Compass, slug: 'vastu-consultant' },
  { title: 'Interior Designs & 3D Walkthrough', desc: 'Bespoke interiors and photorealistic 3D walkthrough visualizations.', icon: Sofa, slug: 'interior-designs' },
  { title: 'Constructions & Civil and Structural Consultant', desc: 'End-to-end construction, civil consultancy, and quality-assured execution.', icon: ClipboardCheck, slug: 'constructions' },
];

/* Everything not featured above, straight from the shared services data. */
const featuredSlugs = new Set(FEATURED.map((s) => s.slug));
const MORE = ALL_SERVICES.filter((s) => !featuredSlugs.has(s.slug));

const pad = (n: number) => String(n).padStart(2, '0');

const AboutServices: React.FC = () => {
  const root = useRef<HTMLElement>(null);

  useMotionScene(root, (el) => {
    const stops: Array<() => void> = [];
    stops.push(playOnEnter(el.querySelector('.as-head'), gsap.from('.as-reveal', {
      y: 28,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.08,
      paused: true,
    }), 85));
    stops.push(playOnEnter(el.querySelector('.as-bento'), gsap.from('.as-tile', {
      y: 48,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.09,
      paused: true,
    }), 82));
    stops.push(playOnEnter(el.querySelector('.as-bento'), gsap.from('.as-tile img', {
      scale: 1.25,
      duration: 1.6,
      ease: 'power3.out',
      stagger: 0.09,
      paused: true,
    }), 82));
    return () => stops.forEach((stop) => stop());
  });

  return (
    <section id="expertise" ref={root} className="ap-services as" aria-labelledby="as-title">
      <FloatingProps props={OBJECTS} mode="section" />
      <div className="ap-container">
        <header className="as-head">
          <div>
            <div className="section-label ap-index as-reveal">
              <span className="section-label-num">03</span>
              <span className="section-label-sep" aria-hidden="true" />
              <span>What we do</span>
            </div>
            <h2 id="as-title" className="ap-h2 as-reveal">
              Comprehensive <em>Engineering Solutions</em>
            </h2>
          </div>
          <div className="as-head-aside as-reveal">
            <p>From concept to completion, we deliver excellence across all aspects of construction.</p>
            <Link to={SERVICES_HREF} className="ap-btn ap-btn-primary as-cta">
              View all services <ArrowRight size={16} strokeWidth={2.25} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <ul className="as-bento">
          {FEATURED.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={s.slug} className={`as-tile as-tile--${i + 1}`}>
                <Link to={`${SERVICES_HREF}#${s.slug}`} className="as-tile-link">
                  <Picture
                    {...serviceImage(s.slug)}
                    sizes={i === 0 ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw'}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="as-tile-shade" aria-hidden="true" />
                  <span className="as-tile-top" aria-hidden="true">
                    <span className="as-tile-num">{pad(i + 1)}</span>
                    <span className="as-tile-icon"><Icon size={18} strokeWidth={1.9} /></span>
                  </span>
                  <span className="as-tile-body">
                    <span className="as-tile-title">{s.title}</span>
                    <span className="as-tile-desc">{s.desc}</span>
                  </span>
                  <span className="as-tile-go" aria-hidden="true">
                    <ArrowUpRight size={18} strokeWidth={2.25} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="as-more as-reveal">
          <span className="as-more-label">Also from SRV</span>
          <ul>
            {MORE.map((s) => (
              <li key={s.slug}>
                <Link to={`${SERVICES_HREF}#${s.slug}`} className="as-chip">
                  {s.title}
                  <ArrowUpRight size={14} strokeWidth={2.25} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default AboutServices;
