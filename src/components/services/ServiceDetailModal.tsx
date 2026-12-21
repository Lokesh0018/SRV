import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, X } from 'lucide-react';
import { SERVICES, serviceImage } from '../../data/services';
import Picture from '../shared/Picture';
import type { ModalDirection } from '../../hooks/useServiceModal';
import './ServiceDetailModal.css';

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

  if (!modalService || !ModalIcon || !modalMedia) return null;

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
      <div className="sp-modal-panel">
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
          <span key={`counter-${modalService.slug}`} className="sp-modal-counter">
            SHEET {modalService.id} · {(modalIndex ?? 0) + 1} / {SERVICES.length}
          </span>
        </div>

        <div className="sp-modal-side">
          <div className="sp-modal-top">
            <div className="sp-modal-badge-group">
              <span key={`icon-${modalService.slug}`} className="sp-modal-icon" aria-hidden="true">
                <ModalIcon size={18} strokeWidth={1.9} />
              </span>
              <span className="sp-modal-eyebrow">SRV Associates // Specification</span>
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
            {modalService.detail && <p className="sp-modal-detail">{modalService.detail}</p>}

            <dl className="sp-modal-specs">
              <div>
                <dt>Primary Focus</dt>
                <dd>{modalService.scope[0]}</dd>
              </div>
              <div>
                <dt>Execution Phase</dt>
                <dd>Concept → Handover</dd>
              </div>
            </dl>

            <div className="sp-modal-scope">
              <p className="sp-modal-scope-label">Included Deliverables</p>
              <ul>
                {modalService.scope.map((item) => (
                  <li key={item}>
                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="sp-modal-footer">
            <div className="sp-modal-nav">
              <button
                type="button"
                className="sp-modal-step"
                aria-label="Previous discipline"
                onClick={() => onStep(-1)}
              >
                <ArrowLeft size={17} strokeWidth={2} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                className="sp-modal-step"
                aria-label="Next discipline"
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
