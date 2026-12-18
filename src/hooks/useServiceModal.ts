import { useCallback, useRef, useState } from 'react';
import { SERVICES } from '../data/services';

export type ModalDirection = 'open' | 'next' | 'prev';

interface ModalState {
  index: number | null;
  prev: number | null;
  dir: ModalDirection;
}

/** Manages open/close, Prev/Next stepping, and focus restoration for the service detail modal. */
export function useServiceModal(totalCount = SERVICES.length) {
  const [{ index: modalIndex, prev: prevModalIndex, dir: modalDir }, setModalState] =
    useState<ModalState>({ index: null, prev: null, dir: 'open' });
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const openModal = useCallback((idx: number) => {
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    setModalState({ index: idx, prev: null, dir: 'open' });
  }, []);

  const closeModal = useCallback(() => {
    setModalState({ index: null, prev: null, dir: 'open' });
    requestAnimationFrame(() => lastTriggerRef.current?.focus?.());
  }, []);

  const stepModal = useCallback(
    (delta: number) => {
      setModalState((s) =>
        s.index === null
          ? s
          : {
              index: (s.index + delta + totalCount) % totalCount,
              prev: s.index,
              dir: delta >= 0 ? 'next' : 'prev',
            },
      );
    },
    [totalCount],
  );

  return {
    modalIndex,
    prevModalIndex,
    modalDir,
    isModalOpen: modalIndex !== null,
    openModal,
    closeModal,
    stepModal,
  };
}
