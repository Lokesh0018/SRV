import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SERVICES, serviceImage } from '../../data/services';
import Picture from '../Picture';
import { prefersReducedMotion } from '../../lib/motion';
import FloatingProps, { type FloatingProp } from '../FloatingProps';
import imgGlasses from '../../assets/construction-glasses.webp';
import imgMegaphone from '../../assets/construction-megaphone.webp';
import imgVest from '../../assets/construction-vest.webp';
import '../../styles/ServicesSection.css';

/* Floating site props behind the showcase, continuing into the FAQ below
   (which carries the tape, hammer, helmet and cones). */
const floaters: FloatingProp[] = [
  { src: imgGlasses, className: 'services-obj-glasses', travel: 50, turn: -35 },
  { src: imgMegaphone, className: 'services-obj-megaphone', travel: -55, turn: -45 },
  { src: imgVest, className: 'services-obj-vest', travel: 60, turn: 25 },
];

const CYCLE_MS = 3200;

const ServicesSection: React.FC = () => {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const active = SERVICES[activeIndex];
  const ActiveIcon = active.icon;

  const inspectOnServices = (slug: string) => {
    navigate(`/services#${slug}`, { state: { inspectSlug: slug } });
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      (entries) => setInView(entries[entries.length - 1].isIntersecting), // latest state of the one element
      { threshold: 0.2 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || isPaused) return;
    if (prefersReducedMotion()) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SERVICES.length);
    }, CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [inView, isPaused]);

  const step = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + SERVICES.length) % SERVICES.length);
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className="services-section"
      aria-labelledby="services-heading"
    >
      <div className="services-bg-grid" aria-hidden="true" />
      <FloatingProps props={floaters} />

      <div className="services-inner">
        <header className="services-header">
          <div className="services-header-main">
            <div className="services-index">
              <span className="services-index-num">02</span>
              <span className="services-index-sep" aria-hidden="true" />
              <span>Expertise</span>
            </div>
            <h2 id="services-heading" className="services-title">
              Integrated <em>Disciplines.</em>
            </h2>
          </div>

          <div className="services-header-aside">
            <p className="services-lede">
              Eleven specialized services uniting architectural planning, structural engineering,
              3D visualization, and turnkey site execution.
            </p>
            <Link to="/services" className="services-all-link">
              Explore all {SERVICES.length} services
              <ArrowUpRight size={16} strokeWidth={2.25} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <div
          className="services-showcase"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsPaused(false);
            }
          }}
        >
          {/* Left column: clean photo plate; details appear on hover/focus, click opens modal */}
          <article
            className="services-stage"
            aria-live="polite"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest('a, button')) return;
              inspectOnServices(active.slug);
            }}
          >
            <div className="services-stage-media">
              <Picture
                key={active.id}
                {...serviceImage(active.slug)} sizes="(max-width: 760px) 100vw, 50vw"
                alt={active.title}
                className="services-stage-img"
                loading="lazy"
                decoding="async"
              />
              <div className="services-stage-scrim" aria-hidden="true" />
            </div>

            <div className="services-stage-top">
              <span className="services-stage-counter">
                {active.id} / {String(SERVICES.length).padStart(2, '0')}
              </span>

              <div className="services-stage-controls">
                <button
                  type="button"
                  className="services-step-btn"
                  aria-label="Previous discipline"
                  onClick={() => step(-1)}
                >
                  <ArrowLeft size={16} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className="services-step-btn"
                  aria-label="Next discipline"
                  onClick={() => step(1)}
                >
                  <ArrowRight size={16} strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="services-stage-body">
              <div className="services-stage-head">
                <span className="services-stage-icon" aria-hidden="true">
                  <ActiveIcon size={20} strokeWidth={1.75} />
                </span>
                <h3 className="services-stage-title">{active.title}</h3>
              </div>

              <div className="services-stage-reveal">
                <div className="services-stage-reveal-inner">
                  <p className="services-stage-desc">{active.desc}</p>

                  <ul className="services-stage-scope" aria-label={`${active.title} scope`}>
                    {active.scope.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <div className="services-stage-actions">
                    <button
                      type="button"
                      className="services-stage-btn"
                      onClick={() => inspectOnServices(active.slug)}
                    >
                      View discipline
                      <ArrowUpRight size={16} strokeWidth={2.25} aria-hidden="true" />
                    </button>
                    <Link to={`/contact?service=${active.slug}`} className="services-stage-ghost">
                      Request quote
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Right column: interactive 11-discipline directory */}
          <div className="services-directory">
            <ol className="services-list" aria-label="All 11 services">
              {SERVICES.map((s, idx) => {
                const Icon = s.icon;
                const isActive = idx === activeIndex;
                return (
                  <li key={s.id} className="services-list-item">
                    <button
                      type="button"
                      className={`services-row${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => {
                        setActiveIndex(idx);
                        inspectOnServices(s.slug);
                      }}
                      onMouseEnter={() => setActiveIndex(idx)}
                    >
                      <span className="services-row-num">{s.id}</span>
                      <span className="services-row-icon" aria-hidden="true">
                        <Icon size={16} strokeWidth={1.75} />
                      </span>
                      <span className="services-row-title">{s.title}</span>
                      <span className="services-row-tag">{s.scope[0]}</span>
                      <ArrowRight
                        className="services-row-arrow"
                        size={16}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
