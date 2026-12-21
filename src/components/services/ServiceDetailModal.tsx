import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { SERVICES, serviceImage } from '../../data/services';
import Picture from '../shared/Picture';
import type { ModalDirection } from '../../hooks/useServiceModal';
import './ServiceDetailModal.css';

/** Minimum horizontal travel, in px, for a swipe to step. */
const SWIPE_PX = 48;

interface ServiceDetailModalProps {
  modalIndex: number | null;
  prevModalIndex: number | null;
  modalDir: ModalDirection;
  onClose: () => void;
  onStep: (delta: number) => void;
  contactHref?: string;
}

/** Accessible, fixed-height discipline specification dialog rendered via portal. */
const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  modalIndex,
  prevModalIndex,
  modalDir,
  onClose,
  onStep,
  contactHref = '/contact',
}) => {
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const isModalOpen = modalIndex !== null;

  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    modalCloseRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onStep(1);
      else if (e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isModalOpen, onClose, onStep]);

  const modalService = modalIndex !== null ? SERVICES[modalIndex] : null;
  const ModalIcon = modalService?.icon ?? null;
  const modalMedia = modalService ? serviceImage(modalService.slug) : null;
  const prevModalService =
    prevModalIndex !== null && prevModalIndex !== modalIndex ? SERVICES[prevModalIndex] : null;
  const prevModalMedia = prevModalService ? serviceImage(prevModalService.slug) : null;

  if (!modalService || !ModalIcon || !modalMedia || modalIndex === null) return null;

  const total = SERVICES.length;
  const totalLabel = String(total).padStart(2, '0');
  const nextService = SERVICES[(modalIndex + 1) % total];
  const prevService = SERVICES[(modalIndex - 1 + total) % total];

  // A horizontal swipe on the panel steps between disciplines (phones).
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) onStep(dx < 0 ? 1 : -1);
  };

  return createPortal(
    <div
      className="sp-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sp-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sp-modal-panel" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="sp-modal-media">
          {prevModalService && prevModalMedia && modalDir !== 'open' && (
            <div
              key={`media-out-${prevModalService.slug}-${modalService.slug}`}
              className={`sp-modal-photo sp-modal-photo--out is-${modalDir}`}
              aria-hidden="true"
            >
              <Picture
                src={prevModalMedia.src}
                srcSet={prevModalMedia.srcSet}
                avifSrcSet={prevModalMedia.avifSrcSet}
                sizes="(max-width: 900px) 100vw, 50vw"
                alt=""
                width={1440}
                height={810}
                decoding="async"
              />
            </div>
          )}
          <div
            key={`media-in-${modalService.slug}`}
            className={`sp-modal-photo sp-modal-photo--in is-${modalDir}`}
          >
            <Picture
              src={modalMedia.src}
              srcSet={modalMedia.srcSet}
              avifSrcSet={modalMedia.avifSrcSet}
              sizes="(max-width: 900px) 100vw, 50vw"
              alt={modalService.title}
              width={1440}
              height={810}
              decoding="async"
            />
          </div>
          <div className="sp-modal-progress" aria-hidden="true">
            <span key={`counter-${modalService.slug}`} className="sp-modal-count">
              <b>{modalService.id}</b> / {totalLabel}
            </span>
            <span className="sp-modal-track">
              {SERVICES.map((s, i) => (
                <i
                  key={s.slug}
                  className={i === modalIndex ? 'is-active' : i < modalIndex ? 'is-done' : undefined}
                />
              ))}
            </span>
          </div>
        </div>

        <div className="sp-modal-side">
          <div className="sp-modal-top">
            <div className="sp-modal-badge-group">
              <span key={`icon-${modalService.slug}`} className="sp-modal-icon" aria-hidden="true">
                <ModalIcon size={18} strokeWidth={1.9} />
              </span>
              <span className="sp-modal-eyebrow">
                Discipline {modalService.id} <span>of {totalLabel}</span>
              </span>
            </div>
            <button
              ref={modalCloseRef}
              type="button"
              className="sp-modal-close"
              aria-label="Close discipline specification"
              onClick={onClose}
            >
              <X size={20} strokeWidth={2} />
            </button>
          </div>

          <div key={`body-${modalService.slug}`} className={`sp-modal-body is-${modalDir}`}>
            <h2 id="sp-modal-title" className="sp-modal-title">
              {modalService.title}
            </h2>
            <p className="sp-modal-desc">{modalService.desc}</p>
            {modalService.detail && (
              <div className="sp-modal-detail">
                <p className="sp-modal-label">How we deliver</p>
                <p>{modalService.detail}</p>
              </div>
            )}

            <div className="sp-modal-scope">
              <p className="sp-modal-label">Included deliverables</p>
              <ol>
                {modalService.scope.map((item, i) => (
                  <li key={item}>
                    <span className="sp-modal-scope-num" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="sp-modal-scope-name">{item}</span>
                    <span className="sp-modal-scope-tick" aria-hidden="true">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="sp-modal-footer">
            <div className="sp-modal-nav">
              <button
                type="button"
                className="sp-modal-step"
                aria-label={`Previous discipline: ${prevService.title}`}
                title={prevService.title}
                onClick={() => onStep(-1)}
              >
                <ArrowLeft size={17} strokeWidth={2} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                className="sp-modal-step"
                aria-label={`Next discipline: ${nextService.title}`}
                title={nextService.title}
                onClick={() => onStep(1)}
              >
                <span>Next</span>
                <ArrowRight size={17} strokeWidth={2} />
              </button>
            </div>

            <Link
              to={`${contactHref}?service=${modalService.slug}`}
              className="sp-modal-cta"
              onClick={() => {
                document.body.style.overflow = '';
              }}
            >
              Request quote <ArrowUpRight size={16} strokeWidth={2.25} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ServiceDetailModal;
