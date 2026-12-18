import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers, MapPin, Maximize2, X } from 'lucide-react';
import { GALLERY_CATEGORIES, GALLERY_ITEMS, type GalleryCategory } from '../data/gallery';
import '../styles/GalleryPage.css';

const Gallery: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const prevTitle = document.title;
    document.title = 'Gallery | SRV Associates';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return filteredItems.findIndex((item) => item.id === selectedId);
  }, [filteredItems, selectedId]);

  const selectedItem = selectedIndex >= 0 ? filteredItems[selectedIndex] : null;

  const openLightbox = useCallback((id: string, trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setSelectedId(id);
  }, []);

  const closeLightbox = useCallback(() => {
    setSelectedId(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      if (selectedIndex < 0 || filteredItems.length === 0) return;
      const next = (selectedIndex + delta + filteredItems.length) % filteredItems.length;
      setSelectedId(filteredItems[next].id);
    },
    [filteredItems, selectedIndex],
  );

  useEffect(() => {
    if (!selectedItem) return;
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
  }, [selectedItem, closeLightbox, stepLightbox]);

  return (
    <main className="gallery-page">
      {/* ---------- hero ---------- */}
      <section className="gp-hero" aria-labelledby="gp-title">
        <div className="gp-hero-grid" aria-hidden="true" />
        <div className="gp-container gp-hero-inner">
          <div className="gp-hero-copy">
            <p className="gp-eyebrow">Visual Archive</p>
            <h1 id="gp-title" className="gp-title">
              From blueprint <em>to built reality.</em>
            </h1>
            <p className="gp-lede">
              Field plates, structural studies, 3D interior comparisons, and finished elevations
              across our architecture, engineering, and construction practice.
            </p>
          </div>

          <dl className="gp-facts">
            <div>
              <dt>Archive</dt>
              <dd>{String(GALLERY_ITEMS.length).padStart(2, '0')} Plates</dd>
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
        </div>
      </section>

      {/* ---------- filter bar & portfolio grid ---------- */}
      <section className="gp-showcase" aria-label="Project gallery">
        <div className="gp-container">
          <div className="gp-controls">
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
                      setSelectedId(null);
                    }}
                  >
                    <span>{category}</span>
                    <span className="gp-filter-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <p className="gp-status" aria-live="polite">
              Showing <strong>{filteredItems.length}</strong> of {GALLERY_ITEMS.length} plates
            </p>
          </div>

          <div
            className={`gp-grid${activeCategory === 'All' ? ' gp-grid--editorial' : ' gp-grid--filtered'}`}
          >
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className={`gp-card gp-card--${item.layout}`}
              >
                <button
                  type="button"
                  className="gp-card-trigger"
                  onClick={(e) => openLightbox(item.id, e.currentTarget)}
                  aria-label={`Inspect plate ${item.id}: ${item.title}`}
                >
                  <div className="gp-card-media">
                    <img
                      src={item.image}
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
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- bottom CTA ---------- */}
      <section className="gp-cta-band" aria-labelledby="gp-cta-title">
        <div className="gp-container">
          <div className="gp-cta-card">
            <div className="gp-cta-copy">
              <p className="gp-cta-eyebrow">Commission a project</p>
              <h2 id="gp-cta-title" className="gp-cta-title">
                Ready to shape your <em>next site?</em>
              </h2>
              <p className="gp-cta-text">
                Share your plot dimensions, drawings, or scope with our engineering and design
                team in Visakhapatnam.
              </p>
            </div>
            <div className="gp-cta-actions">
              <Link to="/contact" className="gp-cta-btn">
                Start a project
                <ArrowUpRight size={18} strokeWidth={2.25} aria-hidden="true" />
              </Link>
              <Link to="/services" className="gp-cta-ghost">
                Explore services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- lightbox modal ---------- */}
      {selectedItem && (
        <div
          className="gp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gp-lightbox-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <div className="gp-lightbox-panel">
            <div className="gp-lightbox-media">
              <img src={selectedItem.image} alt={selectedItem.alt} />
              <span className="gp-lightbox-counter">
                PLATE {selectedItem.id} · {selectedIndex + 1} / {filteredItems.length}
              </span>
            </div>

            <div className="gp-lightbox-side">
              <div className="gp-lightbox-top">
                <span className="gp-lightbox-discipline">{selectedItem.discipline}</span>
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
                    Location
                  </dt>
                  <dd>{selectedItem.location}</dd>
                </div>
              </dl>

              <div className="gp-lightbox-specs">
                <p className="gp-lightbox-specs-label">Scope Highlights</p>
                <ul>
                  {selectedItem.specs.map((spec) => (
                    <li key={spec}>{spec}</li>
                  ))}
                </ul>
              </div>

              <div className="gp-lightbox-footer">
                <div className="gp-lightbox-nav">
                  <button
                    type="button"
                    className="gp-lightbox-step"
                    aria-label="Previous plate"
                    onClick={() => stepLightbox(-1)}
                  >
                    <ArrowLeft size={18} strokeWidth={2} />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className="gp-lightbox-step"
                    aria-label="Next plate"
                    onClick={() => stepLightbox(1)}
                  >
                    <span>Next</span>
                    <ArrowRight size={18} strokeWidth={2} />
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
        </div>
      )}
    </main>
  );
};

export default Gallery;
