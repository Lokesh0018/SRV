import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Mobile browsers resize the viewport when the URL bar shows/hides while
// scrolling; without this every such resize recalculates every trigger.
ScrollTrigger.config({ ignoreMobileResize: true });

/*
 * The one place that refreshes ScrollTrigger. A refresh re-measures every
 * trigger on the page (a forced layout), so callers ask for one here and
 * requests that arrive close together collapse into a single refresh.
 */
let refreshTimer = 0;
let lastHeight = 0;
export function requestRefresh(delay = 150) {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    ScrollTrigger.refresh();
    lastHeight = document.body.scrollHeight;
  }, delay);
}

/**
 * Keeps trigger positions correct as the page settles (fonts swapping in,
 * lazy images and the footer scene loading, route content mounting) by
 * refreshing once whenever the page height actually changes. This replaces
 * fixed refresh timers scattered through the pages: one debounced refresh
 * instead of several, and none at all when nothing moved.
 * Returns a cleanup function.
 */
export function refreshOnLayoutChange(target: Element = document.body): () => void {
  if (!('ResizeObserver' in window)) return () => {};

  lastHeight = target.scrollHeight;
  let timer = 0;

  const ro = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      // pin spacers resize the page during a refresh; only react to real changes
      if (Math.abs(target.scrollHeight - lastHeight) < 2) return;
      lastHeight = target.scrollHeight;
      requestRefresh(0);
    }, 150);
  });
  ro.observe(target);

  // web fonts change line heights everywhere once they arrive
  document.fonts?.ready.then(() => requestRefresh()).catch(() => {});

  return () => {
    ro.disconnect();
    window.clearTimeout(timer);
    window.clearTimeout(refreshTimer);
  };
}

export { gsap, ScrollTrigger };
