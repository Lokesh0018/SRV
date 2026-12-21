import FaqSection from '../components/sections/FaqSection';
import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { gsap } from '../lib/scrollTrigger';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react';
import { PHONE_SIZES, SERVICES, serviceImage, serviceImageSmall, serviceImageSmallAvif } from '../data/services';
import Picture from '../components/Picture';
import FloatingProps, { type FloatingProp } from '../components/FloatingProps';
import { ProjectCta } from '../components/cta';
import CautionTapeSection from '../components/sections/CautionTapeSection';
import { useServiceModal } from '../hooks/useServiceModal';
import imgVest from '../assets/construction-vest.webp';
import imgGlasses from '../assets/construction-glasses.webp';
import imgMegaphone from '../assets/construction-megaphone.webp';
import imgTape from '../assets/construction-measuring-tape.webp';
import { prefersReducedMotion } from '../lib/motion';
import '../styles/ServicesPage.css';

const CONTACT_HREF = '/contact';

const CYCLE_MS = 2800;


/* The detail modal only runs once a card is opened, so its code (about a third
   of this page's chunk) loads on demand. It is fetched on intent: hovering,
   focusing or touching a card, or picking a service in the deck. import() is
   cached, so the open itself costs nothing more. */
const loadServiceModal = () => import('../components/ServiceDetailModal');
const ServiceDetailModal = lazy(loadServiceModal);
const prefetchServiceModal = () => {
  loadServiceModal().catch(() => {}); // a failed prefetch is retried by the open
};

/* Construction props floating in colour down the catalogue's gutters, scrubbed
   with scroll. The FAQ right below floats the hammer, helmet, cones and tape,
   so this list leads with the other props and keeps the tape up at the top,
   well away from the FAQ's. Module-level so FloatingProps sets them up once. */
const CATALOGUE_PROPS: FloatingProp[] = [
  { src: imgVest, className: 'sp-obj-vest', travel: 50, turn: 20 },
  { src: imgGlasses, className: 'sp-obj-glasses', travel: -55, turn: -35 },
  { src: imgMegaphone, className: 'sp-obj-megaphone', travel: 55, turn: 30 },
  { src: imgTape, className: 'sp-obj-tape', travel: -45, turn: -25 },
];

const Services: React.FC = () => {
  const location = useLocation();
  const root = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const scrollOpenTimerRef = useRef<number | null>(null);
  const handledLocationKeyRef = useRef<string | null>(null);
  const [{ index: activeIndex, prev: prevIndex }, setDeckState] = useState<{
    index: number;
    prev: number;
  }>({ index: 0, prev: 0 });
  const [heroInView, setHeroInView] = useState(true);
  const [isControlPaused, setIsControlPaused] = useState(false);
  const {
    modalIndex,
    prevModalIndex,
    modalDir,
    isModalOpen,
    openModal,
    closeModal,
    stepModal,
  } = useServiceModal(SERVICES.length);

  const isCyclingPaused = !heroInView || isControlPaused || isModalOpen;

  const activeService = SERVICES[activeIndex];

  const selectIndex = useCallback((target: number) => {
    setDeckState((s) => (target === s.index ? s : { index: target, prev: s.index }));
  }, []);

  const inspectService = useCallback(
    (idx: number) => {
      const target = SERVICES[idx];
      if (!target) return;
      prefetchServiceModal(); // it opens after the scroll below
      selectIndex(idx);

      if (scrollOpenTimerRef.current !== null) {
        window.clearTimeout(scrollOpenTimerRef.current);
      }

      const prefersReduced = prefersReducedMotion();
      const cardEl = document.getElementById(target.slug);
      cardEl?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });

      scrollOpenTimerRef.current = window.setTimeout(
        () => {
          openModal(idx);
          scrollOpenTimerRef.current = null;
        },
        prefersReduced ? 0 : 480,
      );
    },
    [openModal, selectIndex],
  );

  useEffect(() => {
    return () => {
      if (scrollOpenTimerRef.current !== null) {
        window.clearTimeout(scrollOpenTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const state = location.state as { inspectSlug?: string } | null;
    const inspectSlug = state?.inspectSlug;
    const hashSlug = location.hash ? location.hash.slice(1) : '';
    const targetSlug = inspectSlug || hashSlug;
    if (!targetSlug) return;
    if (handledLocationKeyRef.current === location.key) return;

    const idx = SERVICES.findIndex((s) => s.slug === targetSlug);
    if (idx === -1) return;

    const rafId = window.requestAnimationFrame(() => {
      handledLocationKeyRef.current = location.key;
      if (inspectSlug) {
        inspectService(idx);
      } else {
        selectIndex(idx);
        const prefersReduced = prefersReducedMotion();
        document
          .getElementById(targetSlug)
          ?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [location.key, location.hash, location.state, inspectService, selectIndex]);

  const step = (delta: number) => {
    setDeckState((s) => {
      const n = SERVICES.length;
      return {
        index: (s.index + delta + n) % n,
        prev: s.index,
      };
    });
  };

  useEffect(() => {
    const el = heroRef.current;
    if (!el || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      (entries) => setHeroInView(entries[entries.length - 1].isIntersecting), // latest state of the one element
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (isCyclingPaused) return;
    if (prefersReducedMotion()) return;

    const interval = window.setInterval(() => {
      setDeckState((s) => ({
        index: (s.index + 1) % SERVICES.length,
        prev: s.index,
      }));
    }, CYCLE_MS);
    return () => window.clearInterval(interval);
  }, [isCyclingPaused]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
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
      <section ref={heroRef} className="sp-hero" aria-labelledby="sp-title">
        <div className="sp-hero-grid" aria-hidden="true" />

        <div className="sp-container sp-table-wrap">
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

              <div
                className="sp-sheet-readout"
                aria-live="polite"
                onMouseEnter={() => setIsControlPaused(true)}
                onMouseLeave={() => setIsControlPaused(false)}
              >
                <div className="sp-readout-bar">
                  <span className="sp-readout-id">
                    <span className={`sp-readout-dot${isCyclingPaused ? ' is-paused' : ''}`} aria-hidden="true" />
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
                  className={`sp-readout-progress${isCyclingPaused ? ' is-paused' : ''}`}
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
                  const rawRel = (idx - activeIndex + n) % n;
                  const delta = rawRel > n / 2 ? rawRel - n : rawRel;
                  const SheetIcon = sheet.icon;
                  const img = serviceImage(sheet.slug);

                  const isFront = delta === 0;
                  const isPrev = delta === -1;
                  const isNext = delta === 1;
                  const isSide = isPrev || isNext;
                  const isEdge = delta === -2 || delta === 2;
                  const isLeavingFront = prevIndex !== activeIndex && idx === prevIndex && isSide;

                  const depthClass = isFront
                    ? 'is-front'
                    : isPrev
                      ? 'is-prev'
                      : isNext
                        ? 'is-next'
                        : delta < 0
                          ? 'is-deep-left'
                          : 'is-deep-right';

                  const transitionFlags = [
                    isEdge ? 'is-edge' : '',
                    isLeavingFront ? 'is-leaving-front' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <article
                      key={sheet.slug}
                      className={`sp-sheet ${depthClass}${transitionFlags ? ` ${transitionFlags}` : ''}`}
                      aria-hidden={!isFront}
                      onClick={
                        isFront
                          ? () => inspectService(idx)
                          : isPrev
                            ? () => step(-1)
                            : isNext
                              ? () => step(1)
                              : undefined
                      }
                    >
                      {/* sheets three or more steps back are fully transparent and
                          never animate into view, so they render as empty shells */}
                      {Math.abs(delta) <= 2 && (
                        <>
                          <div className="sp-sheet-media">
                            {/* the front sheet and its neighbours (one step away) get full
                                resolution; sheets stacked further back only show a
                                sliver, so they get the 640 px file, loaded lazily.
                                Only the front sheet is high priority: the neighbours
                                peek out beside it and come next, so they load right
                                after it rather than competing with it. */}
                            <Picture
                              src={Math.abs(delta) <= 1 ? img.src : serviceImageSmall(sheet.slug)}
                              srcSet={Math.abs(delta) <= 1 ? img.srcSet : undefined}
                              avifSrcSet={Math.abs(delta) <= 1 ? img.avifSrcSet : serviceImageSmallAvif(sheet.slug)}
                              sizes={`${PHONE_SIZES}, (max-width: 960px) 100vw, 44vw`}
                              alt={isFront ? sheet.title : ''}
                              loading={Math.abs(delta) <= 1 ? 'eager' : 'lazy'}
                              fetchPriority={isFront ? 'high' : 'low'}
                              decoding="async"
                              className="sp-sheet-img"
                            />
                            <div className="sp-sheet-scrim" aria-hidden="true" />

                            <div className="sp-sheet-top">
                              <span className="sp-sheet-stamp">DWG · {sheet.id}</span>
                              {isFront && (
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
                                  <button
                                    type="button"
                                    className="sp-sheet-step"
                                    onClick={(e) => { e.stopPropagation(); inspectService(idx); }}
                                    aria-label={`Inspect ${sheet.title} details`}
                                  >
                                    <Maximize2 size={15} strokeWidth={2} aria-hidden="true" />
                                  </button>
                                </div>
                              )}
                            </div>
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
                        </>
                      )}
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
            <ol
              className="sp-rail-list"
              onMouseEnter={() => setIsControlPaused(true)}
              onMouseLeave={() => setIsControlPaused(false)}
              onFocusCapture={() => setIsControlPaused(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsControlPaused(false);
                }
              }}
            >
              {SERVICES.map((s, idx) => {
                const Icon = s.icon;
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={s.id}
                    className="sp-rail-item"
                    onMouseEnter={() => selectIndex(idx)}
                  >
                    <button
                      type="button"
                      className={`sp-rail-pill${isActive ? ' is-active' : ''}`}
                      onFocus={() => selectIndex(idx)}
                      onClick={() => inspectService(idx)}
                      aria-label={`Inspect ${s.title} details`}
                    >
                      <span className="sp-rail-num">{s.id}</span>
                      <Icon size={14} strokeWidth={1.9} aria-hidden="true" />
                      <span className="sp-rail-name">{s.short}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- architectural service catalog grid ---------- */}
      <section ref={listRef} className="sp-list" aria-label="Service specifications">
        <FloatingProps props={CATALOGUE_PROPS} />
        <div className="sp-container">
          <header className="sp-list-head">
            <div>
              <p className="sp-list-eyebrow">Discipline Directory · 01—{String(SERVICES.length).padStart(2, '0')}</p>
              <h2 className="sp-list-title">
                Inspect every <em>discipline sheet.</em>
              </h2>
            </div>
            <p className="sp-list-sub">
              Click any discipline card to open its full engineering brief, deliverables checklist,
              and project consultation link.
            </p>
          </header>

          <div className="sp-grid">
            {SERVICES.map((s, i) => {
              const Icon = s.icon;
              const isFeatured = i === 0;
              return (
                <article
                  key={s.id}
                  id={s.slug}
                  className={`sp-card${isFeatured ? ' is-featured' : ''}`}
                  aria-labelledby={`${s.slug}-title`}
                >
                  <button
                    type="button"
                    className="sp-card-trigger"
                    onClick={() => openModal(i)}
                    onPointerEnter={prefetchServiceModal}
                    onFocus={prefetchServiceModal}
                    aria-label={`Inspect ${s.title} details`}
                  >
                    <div className="sp-card-media">
                      <Picture
                        {...serviceImage(s.slug)}
                        sizes={`${PHONE_SIZES}, ${isFeatured ? '(max-width: 900px) 100vw, 45vw' : '(max-width: 760px) 100vw, 33vw'}`}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="sp-card-badge">
                        {s.id} / {String(SERVICES.length).padStart(2, '0')}
                      </span>
                      <span className="sp-card-expand" aria-hidden="true">
                        <Maximize2 size={15} strokeWidth={2} />
                      </span>
                    </div>

                    <div className="sp-card-body">
                      <div className="sp-card-top">
                        <span className="sp-card-icon" aria-hidden="true">
                          <Icon size={20} strokeWidth={1.85} />
                        </span>
                        <span className="sp-card-kicker">{s.scope[0]}</span>
                      </div>

                      <h3 id={`${s.slug}-title`} className="sp-card-title">
                        {s.title}
                      </h3>
                      <p className="sp-card-desc">{s.desc}</p>

                      <ul className="sp-card-scope" aria-hidden="true">
                        {s.scope.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>

                      <span className="sp-card-link">
                        Inspect specification <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <FaqSection page="services" />
      {/* ---------- site-perimeter tapes: hand-off from the FAQ to the CTA, all on the canvas ---------- */}
      <CautionTapeSection className="tape--canvas" />

      {/* ---------- CTA: shared crane banner ---------- */}
      <ProjectCta background="canvas" secondaryHref="/gallery" secondaryLabel="See our projects" />

      {/* the modal renders nothing while closed, so it mounts only when open */}
      {modalIndex !== null && (
        <Suspense fallback={null}>
          <ServiceDetailModal
            modalIndex={modalIndex}
            prevModalIndex={prevModalIndex}
            modalDir={modalDir}
            onClose={closeModal}
            onStep={stepModal}
            contactHref={CONTACT_HREF}
          />
        </Suspense>
      )}
    </main>
  );
};

export default Services;
