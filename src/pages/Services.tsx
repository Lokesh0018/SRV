import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { SERVICES, serviceImage } from '../data/services';
import ParallaxIcons from '../components/ParallaxIcons';
import iconTape from '../assets/construction-measuring-tape.webp';
import iconHelmet from '../assets/construction-helmet.webp';
import iconCones from '../assets/construction-cones.webp';
import iconGlasses from '../assets/construction-glasses.webp';
import iconHammer from '../assets/construction-hammer.webp';
import '../styles/ServicesPage.css';

const CONTACT_HREF = '/contact';

const CYCLE_MS = 3800;

const Services: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLElement>(null);
  const [{ index: activeIndex, prev: prevIndex, dir: slideDir }, setDeckState] = useState<{
    index: number;
    prev: number;
    dir: 'next' | 'prev' | 'idle';
  }>({ index: 0, prev: 0, dir: 'idle' });
  const [isPaused, setIsPaused] = useState(false);

  const activeService = SERVICES[activeIndex];

  const selectIndex = (target: number, explicitDir?: 'next' | 'prev') => {
    setDeckState((s) => {
      if (target === s.index) return s;
      const n = SERVICES.length;
      const fwd = (target - s.index + n) % n;
      const bwd = (s.index - target + n) % n;
      return {
        index: target,
        prev: s.index,
        dir: explicitDir ?? (fwd <= bwd ? 'next' : 'prev'),
      };
    });
  };

  const step = (delta: number) => {
    setDeckState((s) => {
      const n = SERVICES.length;
      return {
        index: (s.index + delta + n) % n,
        prev: s.index,
        dir: delta >= 0 ? 'next' : 'prev',
      };
    });
  };

  React.useEffect(() => {
    if (isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const interval = window.setInterval(() => {
      setDeckState((s) => ({
        index: (s.index + 1) % SERVICES.length,
        prev: s.index,
        dir: 'next',
      }));
    }, CYCLE_MS);
    return () => window.clearInterval(interval);
  }, [isPaused]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const prevTitle = document.title;
    document.title = 'Services | SRV Associates';

    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('.sp-table-copy > *', { opacity: 0, y: 16, duration: 0.55, stagger: 0.08, clearProps: 'transform,opacity' }, 0.05)
          .from('.sp-deck-stage', { opacity: 0, y: 20, scale: 0.98, duration: 0.65, clearProps: 'transform,opacity' }, 0.14)
          .from('.sp-rail-item', { opacity: 0, y: 10, duration: 0.4, stagger: 0.025, clearProps: 'transform,opacity' }, 0.22);
      });
    }, el);

    return () => {
      ctx.revert();
      document.title = prevTitle;
    };
  }, []);

  return (
    <main ref={root} className="services-page">
      {/* ---------- option 2 hero: structural drafting table + layered sheet stack ---------- */}
      <section className="sp-hero" aria-labelledby="sp-title">
        <div className="sp-hero-grid" aria-hidden="true" />

        <div
          className="sp-container sp-table-wrap"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsPaused(false);
            }
          }}
        >
          {/* Drafting Ruler Datum Strip */}
          <div className="sp-ruler" aria-hidden="true">
            <span className="sp-ruler-ticks" />
            <div className="sp-ruler-labels">
              <span>SCALE 1:100</span>
              <span>DWG SERIES // 01—{String(SERVICES.length).padStart(2, '0')}</span>
              <span>SRV ASSOCIATES · VISAKHAPATNAM</span>
            </div>
          </div>

          {/* Two-Column Drafting Table */}
          <div className="sp-table">
            {/* Left: Monumental Type + Active Sheet Readout + Primary Actions */}
            <div className="sp-table-copy">
              <p className="sp-eyebrow">Engineering &amp; Design Practice</p>
              <h1 id="sp-title" className="sp-title">
                Eleven disciplines. <em>Engineered on one sheet.</em>
              </h1>

              <div className="sp-sheet-readout" aria-live="polite">
                <div className="sp-readout-bar">
                  <span className="sp-readout-id">
                    <span className={`sp-readout-dot${isPaused ? ' is-paused' : ''}`} aria-hidden="true" />
                    SHEET {activeService.id} / {String(SERVICES.length).padStart(2, '0')}
                  </span>
                  <span className="sp-readout-name">{activeService.title}</span>
                </div>

                <p key={activeService.id} className="sp-readout-desc sp-lede-animate">
                  {activeService.desc}
                </p>

                <div className="sp-readout-foot">
                  <ul className="sp-readout-scope" aria-label={`${activeService.title} scope`}>
                    {activeService.scope.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <div className="sp-readout-links">
                    <a href={`#${activeService.slug}`} className="sp-readout-link">
                      Specification <ArrowDown size={14} strokeWidth={2.2} aria-hidden="true" />
                    </a>
                    <Link to={`${CONTACT_HREF}?service=${activeService.slug}`} className="sp-readout-link is-accent">
                      Request quote <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <span
                  key={`prog-${activeService.id}`}
                  className={`sp-readout-progress${isPaused ? ' is-paused' : ''}`}
                  style={{ ['--sp-cycle-ms' as string]: `${CYCLE_MS}ms` }}
                  aria-hidden="true"
                />
              </div>

              <div className="sp-hero-actions">
                <Link to={CONTACT_HREF} className="sp-btn">
                  Get Free Consultation <ArrowUpRight size={17} strokeWidth={2.25} aria-hidden="true" />
                </Link>
                <a href={`#${SERVICES[0].slug}`} className="sp-btn-ghost">
                  All {SERVICES.length} Services <ArrowDown size={16} strokeWidth={2.2} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right: Tactile Depth-Stacked Architectural Drawing Sheets */}
            <div className="sp-deck">
              <span className="sp-deck-cross sp-deck-cross--tl" aria-hidden="true" />
              <span className="sp-deck-cross sp-deck-cross--tr" aria-hidden="true" />
              <span className="sp-deck-cross sp-deck-cross--bl" aria-hidden="true" />
              <span className="sp-deck-cross sp-deck-cross--br" aria-hidden="true" />
              <div className="sp-deck-stage">
                {SERVICES.map((sheet, idx) => {
                  const n = SERVICES.length;
                  const rel = (idx - activeIndex + n) % n;
                  const SheetIcon = sheet.icon;
                  const img = serviceImage(sheet.slug);

                  const isFront = rel === 0;
                  const isMid = rel === 1;
                  const isBack = rel === 2;
                  const hasChanged = prevIndex !== activeIndex;
                  const isLeavingBack =
                    hasChanged &&
                    idx === prevIndex &&
                    (slideDir === 'next' || rel > 2);
                  const isComingForward =
                    hasChanged && slideDir === 'prev' && isFront;

                  const depthClass = isFront
                    ? 'is-front'
                    : isMid
                      ? 'is-mid'
                      : isBack
                        ? 'is-back'
                        : 'is-deep';

                  const animClass = isLeavingBack
                    ? 'is-leaving-back'
                    : isComingForward
                      ? 'is-coming-forward'
                      : '';

                  return (
                    <article
                      key={sheet.slug}
                      className={`sp-sheet ${depthClass}${animClass ? ` ${animClass}` : ''}`}
                      aria-hidden={!isFront}
                      onClick={!isFront && rel <= 2 ? () => selectIndex(idx, 'next') : undefined}
                    >
                      <div className="sp-sheet-media">
                        <img
                          src={img.src}
                          srcSet={isFront ? img.srcSet : undefined}
                          sizes="(max-width: 960px) 100vw, 44vw"
                          alt={isFront ? sheet.title : ''}
                          loading={rel <= 3 || isLeavingBack ? 'eager' : 'lazy'}
                          decoding="async"
                          className="sp-sheet-img"
                        />
                        <div className="sp-sheet-scrim" aria-hidden="true" />

                        {isFront && (
                          <div className="sp-sheet-top">
                            <span className="sp-sheet-stamp">DWG · {sheet.id}</span>
                            <div className="sp-sheet-controls">
                              <button
                                type="button"
                                className="sp-sheet-step"
                                onClick={(e) => { e.stopPropagation(); step(-1); }}
                                aria-label="Previous drawing sheet"
                              >
                                <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                className="sp-sheet-step"
                                onClick={(e) => { e.stopPropagation(); step(1); }}
                                aria-label="Next drawing sheet"
                              >
                                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Architectural Paper Title Block */}
                      <div className="sp-sheet-titleblock">
                        <div className="sp-tb-cell sp-tb-icon" aria-hidden="true">
                          <SheetIcon size={18} strokeWidth={1.85} />
                        </div>
                        <div className="sp-tb-cell sp-tb-main">
                          <span className="sp-tb-kicker">DISCIPLINE SHEET · {sheet.scope[0]}</span>
                          <span className="sp-tb-title">{sheet.title}</span>
                        </div>
                        <div className="sp-tb-cell sp-tb-meta">
                          <span className="sp-tb-kicker">INDEX</span>
                          <span className="sp-tb-num">{sheet.id} / {String(SERVICES.length).padStart(2, '0')}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Edge: Continuous 11-Discipline Horizontal Rail */}
          <div className="sp-rail" role="navigation" aria-label="Jump to a discipline">
            <div className="sp-rail-label" aria-hidden="true">
              <span>SHEET RAIL</span>
              <span>01—{String(SERVICES.length).padStart(2, '0')}</span>
            </div>
            <ol className="sp-rail-list">
              {SERVICES.map((s, idx) => {
                const Icon = s.icon;
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={s.id}
                    className="sp-rail-item"
                    onMouseEnter={() => selectIndex(idx)}
                    onFocus={() => selectIndex(idx)}
                  >
                    <a href={`#${s.slug}`} className={`sp-rail-pill${isActive ? ' is-active' : ''}`}>
                      <span className="sp-rail-num">{s.id}</span>
                      <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
                      <span className="sp-rail-name">{s.short}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- individual service cards ---------- */}
      <section ref={listRef} className="sp-list" aria-label="Service details">
        <ParallaxIcons
          containerRef={listRef}
          icons={[
            { src: iconTape, className: 'px-icon-services-1' },
            { src: iconHelmet, className: 'px-icon-services-2' },
            { src: iconCones, className: 'px-icon-services-3' },
            { src: iconGlasses, className: 'px-icon-services-4' },
            { src: iconHammer, className: 'px-icon-services-5' },
          ]}
        />
        <div className="sp-container">
          {SERVICES.map((s, i) => {
            const Icon = s.icon;
            return (
              <article key={s.id} id={s.slug} className={`sp-card${i % 2 ? ' is-flipped' : ''}`} aria-labelledby={`${s.slug}-title`}>
                <div className="sp-card-media">
                  <img {...serviceImage(s.slug)} sizes="(max-width: 760px) 100vw, 33vw" alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                  <span className="sp-card-badge">{s.id} / {String(SERVICES.length).padStart(2, '0')}</span>
                </div>
                <div className="sp-card-body">
                  <span className="sp-card-icon" aria-hidden="true"><Icon size={24} strokeWidth={1.75} /></span>
                  <h2 id={`${s.slug}-title`} className="sp-card-title">{s.title}</h2>
                  <p className="sp-card-desc">{s.desc}</p>
                  {s.detail && <p className="sp-card-detail">{s.detail}</p>}
                  <ul className="sp-card-scope" aria-label={`${s.title} scope`}>
                    {s.scope.map((item) => (
                      <li key={item}><Check size={16} strokeWidth={2.5} aria-hidden="true" />{item}</li>
                    ))}
                  </ul>
                  <Link to={`${CONTACT_HREF}?service=${s.slug}`} className="sp-card-link">
                    Discuss your project <ArrowRight size={16} strokeWidth={2.25} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section ref={ctaRef} className="sp-cta" aria-labelledby="sp-cta-title">
        <ParallaxIcons
          containerRef={ctaRef}
          icons={[
            { src: iconHelmet, className: 'px-icon-cta-1' },
            { src: iconTape, className: 'px-icon-cta-2' },
          ]}
        />
        <div className="sp-container">
          <div className="sp-cta-card">
            <div>
              <h2 id="sp-cta-title" className="sp-cta-title">Ready to Start Your Next Project?</h2>
              <p className="sp-cta-text">Let's transform your vision into reality with expert engineering and design solutions</p>
            </div>
            <Link to={CONTACT_HREF} className="sp-btn">
              Get Free Consultation <ArrowUpRight size={18} strokeWidth={2.25} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Services;
