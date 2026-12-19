import { useEffect, type RefObject } from 'react';

/*
 * Looping CSS animations keep the browser busy even when nobody can see
 * them. Sections with a loop pass their root here: while the root is
 * off-screen it carries data-offscreen, and a rule in index.css pauses every
 * animation inside it. One observer is shared by the whole page.
 */
let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting);
    },
    { rootMargin: '100px 0px' },
  );
  return observer;
}

export function useOffscreenPause(ref: RefObject<Element | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = getObserver();
    io.observe(el);
    return () => {
      io.unobserve(el);
      el.removeAttribute('data-offscreen');
    };
  }, [ref]);
}
