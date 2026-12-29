import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { gsap } from '../lib/scrollTrigger';
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Layers,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import { GALLERY_CATEGORIES, GALLERY_ITEMS, plateThumb, type GalleryCategory } from '../data/gallery';
import FloatingProps, { type FloatingProp } from '../components/shared/FloatingProps';
import imgTape from '../assets/props/measuring-tape.webp';
import imgHelmet from '../assets/props/helmet.webp';
import imgCones from '../assets/props/cones.webp';
import imgGlasses from '../assets/props/glasses.webp';
import ProjectCta from '../components/shared/ProjectCta';
import CautionTapeSection from '../components/shared/CautionTapeSection';
import Picture from '../components/shared/Picture';
import { prefersReducedMotion } from '../lib/motion';
import { useMotionScene } from '../hooks/useMotionScene';
import { usePageEntry } from '../hooks/usePageEntry';
import './GalleryPage.css';

function comparison(id: string, tab: string, discipline: string, specs: string[],
  before: [string, string], after: [string, string]) {
  const plates = [before, after].map(([title, alt], i) => {
    const phase = i === 0 ? 'Before' : 'After';
    return {
      id: `${id}-${phase.toLowerCase()}`,
      image: `/media/compare/${id}-${phase.toLowerCase()}.webp`,
      srcSet: `/media/compare/${id}-${phase.toLowerCase()}-960.webp 960w, /media/compare/${id}-${phase.toLowerCase()}.webp 1440w`,
      avifSrcSet: `/media/compare/${id}-${phase.toLowerCase()}-960.avif 960w, /media/compare/${id}-${phase.toLowerCase()}.avif 1440w`,
      title, alt, phase, discipline, specs,
      caption: alt,
      location: 'AI visualization',
    };
  });
  return { id, tab, plates };
}

/* the compare stage is full width below 980 px, about half the page above */
/* Colour props down the plate archive, alternating sides like the Services
   catalogue. Module-level so FloatingProps sets them up once. */
const ARCHIVE_PROPS: FloatingProp[] = [
  { src: imgTape, className: 'gp-obj-tape', travel: 50, turn: 20 },
  { src: imgHelmet, className: 'gp-obj-helmet', travel: -55, turn: -30 },
  { src: imgCones, className: 'gp-obj-cones', travel: 45, turn: 25 },
  { src: imgGlasses, className: 'gp-obj-glasses', travel: -50, turn: -35 },
];

const COMPARE_SIZES = '(min-width: 980px) 52vw, 100vw';

const COMPARE_PAIRS = [
  comparison('villa', 'Blueprint → Villa', 'Architecture', ['Facade', 'Balcony', 'Sun shading'],
    ['Villa elevation', 'A front elevation drawing outlines the balcony, entrance and vertical fins.'],
    ['Villa exterior', 'White walls and terracotta fins frame the double-height entrance.']),
  comparison('frame', 'Model → RCC Frame', 'Structural design', ['Columns', 'Beams', 'Slabs'],
    ['Structural model', 'A wireframe view shows the columns and floor slabs of a three-storey structure.'],
    ['Concrete frame', 'The same frame appears in concrete with reinforcing bars above the roof slab.']),
  comparison('interior', 'Sketch → Fit-Out', 'Interior design', ['Lighting', 'Millwork', 'Furniture'],
    ['Living room sketch', 'A perspective sketch places seating and cabinetry around the central window.'],
    ['Finished interior', 'Cove lighting illuminates the ivory sofa and timber feature wall.']),
];

/*
 * Only the visible pair is in the page. The next pair is fetched once the
 * current one has loaded (the tabs advance on their own), or as soon as
 * a tab is hovered or focused, so switching never shows an empty stage.
 */
const prefetchedPairs = new Set<string>();
function prefetchPair(idx: number) {
  const pair = COMPARE_PAIRS[idx % COMPARE_PAIRS.length];
  if (prefetchedPairs.has(pair.id)) return;
  prefetchedPairs.add(pair.id);
  // the stage shows the AVIF, so that is what gets fetched ahead. A preload
  // with type="image/avif" is skipped by browsers that can't use AVIF; they
  // simply load their WebP when the pair is shown.
  for (const plate of pair.plates) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.type = 'image/avif';
    link.imageSrcset = plate.avifSrcSet;
    link.imageSizes = COMPARE_SIZES;
    document.head.appendChild(link);
  }
}

type RowKind = 'pair' | 'triple' | 'single';

/**
 * Lays plates out in 12-column rows: 7+5, 5+7, 4+4+4, repeating. Near the end
 * the row size is changed so the last row is never left with an empty slot.
 */
function editorialRows(count: number): { span: number; row: RowKind }[] {
  const cycle = [2, 2, 3];
  const out: { span: number; row: RowKind }[] = [];
  let pairs = 0;
  for (let k = 0, rem = count; rem > 0; k++) {
    let size = cycle[k % cycle.length];
    if (size > rem || rem - size === 1) size = rem === 1 ? 1 : rem === 3 ? 3 : 2;
    if (size === 1) out.push({ span: 12, row: 'single' });
    else if (size === 3) for (let i = 0; i < 3; i++) out.push({ span: 4, row: 'triple' });
    else {
      const [a, b] = pairs++ % 2 === 0 ? [7, 5] : [5, 7];
      out.push({ span: a, row: 'pair' }, { span: b, row: 'pair' });
    }
    rem -= size;
  }
  return out;
}

type LightboxDir = 'open' | 'next' | 'prev';

/** Minimum horizontal travel, in px, for a swipe to step the lightbox. */
const LB_SWIPE_PX = 48;

interface LightboxState {
  id: string | null;
  prevId: string | null;
  dir: LightboxDir;
}

const GalleryPage: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const compareStageRef = useRef<HTMLDivElement>(null);
  const compareHandleRef = useRef<HTMLButtonElement>(null);
  const badgeBeforeRef = useRef<HTMLSpanElement>(null);
  const badgeAfterRef = useRef<HTMLSpanElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const lbTouchRef = useRef<{ x: number; y: number } | null>(null);
  const draggingRef = useRef(false);
  const wipeRef = useRef(50);
  const phaseRef = useRef(0);
  const lastDirRef = useRef<1 | -1>(1);
  const keyHoldTimerRef = useRef<number | null>(null);
  const tabElapsedRef = useRef(0);
  const tabStartedAtRef = useRef(0);

  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [pairIdx, setPairIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isKeyHold, setIsKeyHold] = useState(false);
  const [isTabControlsPaused, setIsTabControlsPaused] = useState(false);
  const [heroInView, setHeroInView] = useState(true);

  const [{ id: selectedId, prevId: prevSelectedId, dir: lightboxDir }, setLightbox] =
    useState<LightboxState>({ id: null, prevId: null, dir: 'open' });

  const isLightboxOpen = selectedId !== null;
  const isTabSwitchPaused =
    !heroInView || isDragging || isKeyHold || isTabControlsPaused || isLightboxOpen;
  const activePair = COMPARE_PAIRS[pairIdx];
  const [beforePlate, afterPlate] = activePair.plates;

  usePageEntry();
  useMotionScene(rootRef, () => {
    gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .from(
        '.gp-hero-copy > *',
        { opacity: 0, y: 16, duration: 0.52, stagger: 0.07, clearProps: 'transform,opacity' },
        0.05,
      )
      .from(
        '.gp-comparator',
        { opacity: 0, y: 18, scale: 0.985, duration: 0.6, clearProps: 'transform,opacity' },
        0.14,
      );
  });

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

  // The wipe position never goes through React state: the auto-sweep runs every
  // frame, and re-rendering this whole page 60 times a second kept the main
  // thread busy. It is written straight to the stage as `--wipe` (0-100),
  // which the CSS turns into transforms, so each frame is composite-only.
  // `announce` updates the slider's aria-valuenow (user moves only, so a
  // focused slider doesn't chatter while it sweeps on its own).
  const applyWipe = useCallback((pct: number, announce: boolean) => {
    wipeRef.current = pct;
    compareStageRef.current?.style.setProperty('--wipe', pct.toFixed(2));
    badgeBeforeRef.current?.classList.toggle('is-dimmed', pct < 18);
    badgeAfterRef.current?.classList.toggle('is-dimmed', pct > 82);
    if (announce) compareHandleRef.current?.setAttribute('aria-valuenow', String(Math.round(pct)));
  }, []);

  const syncPhaseFromWipe = useCallback((pct: number) => {
    const amp = 22;
    const norm = Math.max(-1, Math.min(1, (pct - 50) / amp));
    const basePhase = Math.asin(norm);
    phaseRef.current = lastDirRef.current >= 0 ? basePhase : Math.PI - basePhase;
  }, []);

  useEffect(() => {
    return () => {
      if (keyHoldTimerRef.current !== null) {
        window.clearTimeout(keyHoldTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!heroInView || isDragging || isKeyHold || isLightboxOpen) return;
    if (prefersReducedMotion()) return;

    const amp = 22;
    let rafId = 0;
    let prevTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - prevTime) / 1000));
      prevTime = now;

      phaseRef.current += dt * 0.95;
      const targetPct = 50 + Math.sin(phaseRef.current) * amp;
      const blend = 1 - Math.exp(-5.5 * dt);
      const nextPct = wipeRef.current + (targetPct - wipeRef.current) * blend;

      applyWipe(nextPct, false);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      applyWipe(wipeRef.current, true); // settle: report where the sweep stopped
    };
  }, [heroInView, isDragging, isKeyHold, isLightboxOpen, applyWipe]);

  useEffect(() => {
    if (isTabSwitchPaused) return;
    if (prefersReducedMotion()) return;

    tabStartedAtRef.current = performance.now();
    const remaining = Math.max(120, 5200 - tabElapsedRef.current);

    const timer = window.setTimeout(() => {
      tabElapsedRef.current = 0;
      setPairIdx((prev) => (prev + 1) % COMPARE_PAIRS.length);
    }, remaining);

    return () => {
      tabElapsedRef.current += performance.now() - tabStartedAtRef.current;
      window.clearTimeout(timer);
    };
  }, [isTabSwitchPaused, pairIdx]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const gridRows = useMemo(() => editorialRows(filteredItems.length), [filteredItems.length]);

  const lightboxItems = activePair.plates.some(({ id }) => id === selectedId)
    ? activePair.plates : filteredItems;
  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return lightboxItems.findIndex((item) => item.id === selectedId);
  }, [lightboxItems, selectedId]);

  const selectedItem = selectedIndex >= 0 ? lightboxItems[selectedIndex] : null;
  const prevSelectedItem = useMemo(() => {
    if (!prevSelectedId || prevSelectedId === selectedId) return null;
    return lightboxItems.find((item) => item.id === prevSelectedId) ?? null;
  }, [lightboxItems, prevSelectedId, selectedId]);

  const openLightbox = useCallback(
    (id: string, trigger?: HTMLElement | null) => {
      lastTriggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
      setLightbox({ id, prevId: null, dir: 'open' });
    },
    [],
  );

  const closeLightbox = useCallback(() => {
    setLightbox({ id: null, prevId: null, dir: 'open' });
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightbox((s) => {
        if (!s.id || lightboxItems.length === 0) return s;
        const currIdx = lightboxItems.findIndex((item) => item.id === s.id);
        if (currIdx < 0) return s;
        const nextIdx = (currIdx + delta + lightboxItems.length) % lightboxItems.length;
        return {
          id: lightboxItems[nextIdx].id,
          prevId: s.id,
          dir: delta >= 0 ? 'next' : 'prev',
        };
      });
    },
    [lightboxItems],
  );

  useEffect(() => {
    if (!isLightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isLightboxOpen, closeLightbox, stepLightbox]);

  const setWipeAndTrackDir = useCallback((nextPct: number) => {
    const clamped = Math.max(0, Math.min(100, nextPct));
    const diff = clamped - wipeRef.current;
    if (diff > 0.15) lastDirRef.current = 1;
    else if (diff < -0.15) lastDirRef.current = -1;
    applyWipe(clamped, true);
  }, [applyWipe]);

  const updateWipeFromClientX = useCallback(
    (clientX: number) => {
      const el = compareStageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const raw = ((clientX - rect.left) / rect.width) * 100;
      setWipeAndTrackDir(raw);
    },
    [setWipeAndTrackDir],
  );

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.gp-compare-inspect')) return;
    draggingRef.current = true;
    setIsDragging(true);
    if (keyHoldTimerRef.current !== null) {
      window.clearTimeout(keyHoldTimerRef.current);
      keyHoldTimerRef.current = null;
    }
    setIsKeyHold(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateWipeFromClientX(e.clientX);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateWipeFromClientX(e.clientX);
  };

  const handleStagePointerEnd = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    syncPhaseFromWipe(wipeRef.current);
    setIsDragging(false);
  };

  const scheduleKeyResume = () => {
    setIsKeyHold(true);
    if (keyHoldTimerRef.current !== null) {
      window.clearTimeout(keyHoldTimerRef.current);
    }
    keyHoldTimerRef.current = window.setTimeout(() => {
      syncPhaseFromWipe(wipeRef.current);
      setIsKeyHold(false);
      keyHoldTimerRef.current = null;
    }, 1200);
  };

  const handleHandleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 12 : 4;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setWipeAndTrackDir(wipeRef.current - step);
      scheduleKeyResume();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setWipeAndTrackDir(wipeRef.current + step);
      scheduleKeyResume();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setWipeAndTrackDir(0);
      scheduleKeyResume();
    } else if (e.key === 'End') {
      e.preventDefault();
      setWipeAndTrackDir(100);
      scheduleKeyResume();
    }
  };

  return (
    <main ref={rootRef} className="gallery-page">
      {/* ---------- Studio Light-Table Hero ---------- */}
      <section ref={heroRef} className="gp-hero" aria-labelledby="gp-title">
        <div className="gp-hero-grid" aria-hidden="true" />

        <div className="gp-container gp-hero-wrap">
          {/* CAD Scale Datum Strip */}
          <div className="gp-ruler" aria-hidden="true">
            <span className="gp-ruler-ticks" />
            <div className="gp-ruler-labels">
              <span>ARCHIVE SERIES // 01—{String(GALLERY_ITEMS.length).padStart(2, '0')}</span>
              <span>ARCHITECTURAL · STRUCTURAL · FIELD</span>
              <span>SRV ASSOCIATES · VISAKHAPATNAM</span>
            </div>
          </div>

          <div className="gp-hero-inner">
            {/* Left: Editorial Copy & Studio Spec Strip */}
            <div className="gp-hero-copy">
              <p className="gp-eyebrow">Visual Archive</p>
              <h1 id="gp-title" className="gp-title">
                From blueprint <em>to built reality.</em>
              </h1>
              <p className="gp-lede">
                Drag the divider to compare each drawing with an AI visualization of the same design.
              </p>

              <dl className="gp-facts">
                <div>
                  <dt>Archive</dt>
                  <dd>{String(GALLERY_ITEMS.length).padStart(2, '0')} Plates</dd>
                </div>
                <div>
                  <dt>Categories</dt>
                  <dd>{String(GALLERY_CATEGORIES.length - 1).padStart(2, '0')} Studios</dd>
                </div>
                <div>
                  <dt>Disciplines</dt>
                  <dd>11 Integrated</dd>
                </div>
                <div>
                  <dt>Practice Base</dt>
                  <dd>Visakhapatnam</dd>
                </div>
              </dl>

              <div className="gp-hero-actions">
                <a href="#gp-archive" className="gp-btn">
                  Browse All Plates
                  <ArrowDown size={16} strokeWidth={2.25} aria-hidden="true" />
                </a>
                <Link to="/contact" className="gp-btn-ghost">
                  Commission a Project
                  <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right: Interactive Blueprint-to-Built Wipe Comparator */}
            <div className="gp-comparator">
              <span className="gp-lt-cross gp-lt-cross--tl" aria-hidden="true" />
              <span className="gp-lt-cross gp-lt-cross--tr" aria-hidden="true" />
              <span className="gp-lt-cross gp-lt-cross--bl" aria-hidden="true" />
              <span className="gp-lt-cross gp-lt-cross--br" aria-hidden="true" />

              <div className="gp-compare-card">
                <div
                  ref={compareStageRef}
                  className="gp-compare-stage"
                  onPointerDown={handleStagePointerDown}
                  onPointerMove={handleStagePointerMove}
                  onPointerUp={handleStagePointerEnd}
                  onPointerCancel={handleStagePointerEnd}
                  onLostPointerCapture={handleStagePointerEnd}
                >
                  {/* Base Layer: Blueprint / Design Concept (Left Side) */}
                  <Picture
                    key={`before-${beforePlate.id}`}
                    src={beforePlate.image}
                    srcSet={beforePlate.srcSet}
                    avifSrcSet={beforePlate.avifSrcSet}
                    sizes={COMPARE_SIZES}
                    alt={beforePlate.alt}
                    width={1440}
                    height={810}
                    className="gp-compare-img gp-compare-img--before"
                    draggable={false}
                    decoding="async"
                    fetchPriority={pairIdx === 0 ? 'high' : 'auto'}
                    onLoad={() => prefetchPair(pairIdx + 1)}
                  />

                  {/* Revealed Top Layer: Built Site Execution (Right Side).
                      A window slides right by --wipe while the image inside slides
                      back left by the same amount: a composited wipe, no repaint. */}
                  <div className="gp-compare-reveal">
                    <div className="gp-compare-reveal-inner">
                      <Picture
                        key={`after-${afterPlate.id}`}
                        src={afterPlate.image}
                        srcSet={afterPlate.srcSet}
                        avifSrcSet={afterPlate.avifSrcSet}
                        sizes={COMPARE_SIZES}
                        alt={afterPlate.alt}
                        width={1440}
                        height={810}
                        className="gp-compare-img gp-compare-img--after"
                        draggable={false}
                        decoding="async"
                      />
                    </div>
                  </div>

                  <div className="gp-compare-scrim" aria-hidden="true" />

                  <span ref={badgeBeforeRef} className="gp-compare-badge gp-compare-badge--before">
                    <span className="gp-compare-dot" aria-hidden="true" />
                    BEFORE
                  </span>

                  <span ref={badgeAfterRef} className="gp-compare-badge gp-compare-badge--after">
                    AFTER
                    <span className="gp-compare-dot is-accent" aria-hidden="true" />
                  </span>

                  {/* Interactive Brass/Orange Drafting Rule & Handle */}
                  <div className="gp-compare-track">
                    <div className="gp-compare-divider">
                      <button
                        ref={compareHandleRef}
                        type="button"
                        role="slider"
                        className="gp-compare-handle"
                        aria-label={`Compare ${beforePlate.title} against ${afterPlate.title}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={50}
                        onKeyDown={handleHandleKeyDown}
                      >
                        <ArrowLeftRight size={17} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Pair Readout & Quick Lightbox Inspection Footer */}
                <div className="gp-compare-foot" aria-live="polite">
                  <button
                    type="button"
                    className="gp-compare-inspect"
                    onClick={(e) => openLightbox(beforePlate.id, e.currentTarget)}
                  >
                    <span className="gp-compare-side-tag">DESIGN</span>
                    <span className="gp-compare-side-name">{beforePlate.title}</span>
                  </button>

                  <span className="gp-compare-arrow" aria-hidden="true">
                    →
                  </span>

                  <button
                    type="button"
                    className="gp-compare-inspect is-built"
                    onClick={(e) => openLightbox(afterPlate.id, e.currentTarget)}
                  >
                    <span className="gp-compare-side-tag">VISUALIZATION</span>
                    <span className="gp-compare-side-name">{afterPlate.title}</span>
                  </button>
                </div>
              </div>

              {/* 3-Pair Switcher Tabs */}
              <div
                className="gp-compare-tabs"
                role="tablist"
                aria-label="Comparison studies"
                onMouseEnter={() => setIsTabControlsPaused(true)}
                onMouseLeave={() => setIsTabControlsPaused(false)}
                onFocusCapture={() => setIsTabControlsPaused(true)}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setIsTabControlsPaused(false);
                  }
                }}
              >
                {COMPARE_PAIRS.map((pair, idx) => {
                  const isActive = idx === pairIdx;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`gp-compare-tab${isActive ? ' is-active' : ''}`}
                      onPointerEnter={() => prefetchPair(idx)}
                      onFocus={() => prefetchPair(idx)}
                      onClick={() => {
                        tabElapsedRef.current = 0;
                        setPairIdx(idx);
                      }}
                    >
                      <span className="gp-compare-tab-num">0{idx + 1}</span>
                      <span>{pair.tab}</span>
                      {isActive && (
                        <span
                          key={`prog-${pair.id}`}
                          className={`gp-compare-tab-progress${isTabSwitchPaused ? ' is-paused' : ''}`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Filter Bar & Architectural Plate Archive ---------- */}
      <section id="gp-archive" className="gp-showcase" aria-label="Project gallery">
        <FloatingProps props={ARCHIVE_PROPS} />
        <div className="gp-container">
          <div className="gp-controls-bar">
            <div className="gp-filters" role="tablist" aria-label="Filter plates by discipline">
              {GALLERY_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                const count =
                  category === 'All'
                    ? GALLERY_ITEMS.length
                    : GALLERY_ITEMS.filter((item) => item.category === category).length;

                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`gp-filter-btn${isSelected ? ' is-active' : ''}`}
                    onClick={() => {
                      setActiveCategory(category);
                      setLightbox({ id: null, prevId: null, dir: 'open' });
                    }}
                  >
                    <span>{category}</span>
                    <span className="gp-filter-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <p className="gp-status" aria-live="polite">
              INDEXING <strong>{String(filteredItems.length).padStart(2, '0')}</strong> /{' '}
              {String(GALLERY_ITEMS.length).padStart(2, '0')} PLATES
            </p>
          </div>

          <div
            key={activeCategory}
            className="gp-grid gp-grid--rows"
          >
            {filteredItems.map((item, idx) => (
              <article
                key={item.id}
                className={`gp-card gp-card--row-${gridRows[idx].row}`}
                style={{
                  ['--gp-stagger' as string]: `${Math.min(idx, 6) * 45}ms`,
                  ['--gp-span' as string]: gridRows[idx].span,
                }}
              >
                <button
                  type="button"
                  className="gp-card-trigger"
                  onClick={(e) => openLightbox(item.id, e.currentTarget)}
                  aria-label={`Inspect plate ${item.id}: ${item.title}`}
                >
                  <div
                    className={`gp-card-media${item.fit === 'contain' ? ' is-contain' : ''}`}
                    style={{ aspectRatio: item.aspectRatio }}
                  >
                    <Picture
                      {...plateThumb(item.image)}
                      sizes={`(min-width: 1024px) ${Math.round((gridRows[idx].span / 12) * 100)}vw, (min-width: 768px) 50vw, 100vw`}
                      alt={item.alt}
                      loading={item.id === '01' || item.id === '02' ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                    <div className="gp-card-overlay" aria-hidden="true">
                      <span className="gp-plate-badge">PLATE {item.id}</span>
                      <span className="gp-inspect-pill">
                        Inspect plate
                        <Maximize2 size={14} strokeWidth={2} />
                      </span>
                    </div>
                  </div>

                  <div className="gp-card-body">
                    <div className="gp-card-meta">
                      <span className="gp-card-discipline">{item.discipline}</span>
                      <span className="gp-card-phase">{item.phase}</span>
                    </div>
                    <h2 className="gp-card-title">{item.title}</h2>
                    <p className="gp-card-caption">{item.caption}</p>

                    <ul className="gp-card-specs" aria-label="Technical scope">
                      {item.specs.map((spec) => (
                        <li key={spec}>{spec}</li>
                      ))}
                    </ul>

                    <span className="gp-card-foot" aria-hidden="true">
                      <span className="gp-card-loc">
                        <MapPin size={13} strokeWidth={2} />
                        {item.location}
                      </span>
                      <span className="gp-card-link">
                        Inspect plate
                        <ArrowRight size={14} strokeWidth={2.2} />
                      </span>
                    </span>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- site-perimeter tapes: hand-off from the archive to the CTA ---------- */}
      <CautionTapeSection className="tape--canvas" />

      {/* ---------- CTA: shared crane banner ---------- */}
      <ProjectCta background="canvas" />

      {/* ---------- Directional Fixed-Size Lightbox Modal ---------- */}
      {selectedItem &&
        createPortal(
          <div
            className="gp-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gp-lightbox-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            <div
              className="gp-lightbox-panel"
              onTouchStart={(e) => {
                const t = e.touches[0];
                lbTouchRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                // a horizontal swipe steps between plates (phones)
                const start = lbTouchRef.current;
                lbTouchRef.current = null;
                if (!start) return;
                const t = e.changedTouches[0];
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                if (Math.abs(dx) > LB_SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) stepLightbox(dx < 0 ? 1 : -1);
              }}
            >
              <div className="gp-lightbox-media">
                {prevSelectedItem && lightboxDir !== 'open' && (
                  <div
                    key={`lb-out-${prevSelectedItem.id}-${selectedItem.id}`}
                    className={`gp-lb-photo gp-lb-photo--out is-${lightboxDir}${'fit' in prevSelectedItem && prevSelectedItem.fit === 'contain' ? ' is-contain' : ''}`}
                    aria-hidden="true"
                  >
                    <img src={prevSelectedItem.image} alt="" decoding="async" />
                  </div>
                )}
                <div
                  key={`lb-in-${selectedItem.id}`}
                  className={`gp-lb-photo gp-lb-photo--in is-${lightboxDir}${'fit' in selectedItem && selectedItem.fit === 'contain' ? ' is-contain' : ''}`}
                >
                  <img src={selectedItem.image} alt={selectedItem.alt} decoding="async" />
                </div>
                <div className="gp-lb-progress" aria-hidden="true">
                  <span key={`lb-cnt-${selectedItem.id}`} className="gp-lb-count">
                    <b>{String(selectedIndex + 1).padStart(2, '0')}</b> /{' '}
                    {String(lightboxItems.length).padStart(2, '0')}
                  </span>
                  <span className="gp-lb-track">
                    {lightboxItems.map((item, i) => (
                      <i
                        key={item.id}
                        className={i === selectedIndex ? 'is-active' : i < selectedIndex ? 'is-done' : undefined}
                      />
                    ))}
                  </span>
                </div>
              </div>

              <div className="gp-lightbox-side">
                <div className="gp-lightbox-top">
                  <span className="gp-lightbox-discipline">
                    {selectedItem.discipline} <span>· Plate {selectedItem.id}</span>
                  </span>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    className="gp-lightbox-close"
                    aria-label="Close plate preview"
                    onClick={closeLightbox}
                  >
                    <X size={20} strokeWidth={2} />
                  </button>
                </div>

                <div
                  key={`lb-body-${selectedItem.id}`}
                  className={`gp-lb-body is-${lightboxDir}`}
                >
                  <h2 id="gp-lightbox-title" className="gp-lightbox-title">
                    {selectedItem.title}
                  </h2>
                  <p className="gp-lightbox-caption">{selectedItem.caption}</p>

                  <dl className="gp-lightbox-details">
                    <div>
                      <dt>
                        <Layers size={14} strokeWidth={1.75} aria-hidden="true" />
                        Phase
                      </dt>
                      <dd>{selectedItem.phase}</dd>
                    </div>
                    <div>
                      <dt>
                        <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                        {lightboxItems === activePair.plates ? 'Source' : 'Location'}
                      </dt>
                      <dd>{selectedItem.location}</dd>
                    </div>
                  </dl>

                  <div className="gp-lightbox-specs">
                    <p className="gp-lightbox-specs-label">Scope highlights</p>
                    <ol>
                      {selectedItem.specs.map((spec, i) => (
                        <li key={spec}>
                          <span className="gp-lb-spec-num" aria-hidden="true">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className="gp-lb-spec-name">{spec}</span>
                          <span className="gp-lb-spec-tick" aria-hidden="true">
                            <Check size={13} strokeWidth={3} />
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="gp-lightbox-footer">
                  <div className="gp-lightbox-nav">
                    <button
                      type="button"
                      className="gp-lightbox-step"
                      aria-label={`Previous plate: ${lightboxItems[(selectedIndex - 1 + lightboxItems.length) % lightboxItems.length].title}`}
                      onClick={() => stepLightbox(-1)}
                    >
                      <ArrowLeft size={17} strokeWidth={2} />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      className="gp-lightbox-step"
                      aria-label={`Next plate: ${lightboxItems[(selectedIndex + 1) % lightboxItems.length].title}`}
                      onClick={() => stepLightbox(1)}
                    >
                      <span>Next</span>
                      <ArrowRight size={17} strokeWidth={2} />
                    </button>
                  </div>

                  <Link
                    to="/contact"
                    className="gp-lightbox-cta"
                    onClick={() => {
                      document.body.style.overflow = '';
                    }}
                  >
                    Discuss similar scope
                    <ArrowUpRight size={16} strokeWidth={2.25} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </main>
  );
};

export default GalleryPage;
