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

/*
 * Defers a section's ScrollTrigger setup until the section comes near the
 * viewport. Creating a trigger measures the page (a forced layout), and doing
 * that at mount for every scrubbed section, most of them far below the fold,
 * was the largest JS cost of a phone page load. `margin` is how far beyond the
 * screen (in viewport heights, above and below) the section must come before
 * its triggers are created: far enough that a scrubbed tween has already
 * applied its start state before anything is visible. Triggers created after
 * load measure only themselves, and the layout-change refresh still keeps them
 * in place. `setup` may return a cleanup (e.g. ctx.revert). One observer is
 * shared per margin. Returns a cleanup that cancels or undoes the setup.
 */
type Pending = Map<Element, Array<() => void>>;
const nearObservers = new Map<number, { io: IntersectionObserver; pending: Pending }>();

function nearObserver(margin: number) {
  let o = nearObservers.get(margin);
  if (!o) {
    const pending: Pending = new Map();
    const io = new IntersectionObserver(
      (records) => {
        for (const r of records) {
          if (!r.isIntersecting) continue;
          io.unobserve(r.target);
          const run = pending.get(r.target);
          pending.delete(r.target);
          run?.forEach((fn) => fn());
        }
      },
      { rootMargin: `${margin * 100}% 0px` },
    );
    o = { io, pending };
    nearObservers.set(margin, o);
  }
  return o;
}

export function setupWhenNear(el: Element, setup: () => (() => void) | void, margin = 1.5): () => void {
  if (!('IntersectionObserver' in window)) return setup() ?? (() => {});

  let undo: (() => void) | void;
  let done = false;
  const run = () => {
    if (!done) undo = setup();
  };
  const { io, pending } = nearObserver(margin);
  const list = pending.get(el);
  if (list) list.push(run);
  else {
    pending.set(el, [run]);
    io.observe(el);
  }

  return () => {
    done = true;
    const rest = pending.get(el)?.filter((fn) => fn !== run);
    if (rest?.length) pending.set(el, rest);
    else if (pending.has(el)) {
      pending.delete(el);
      io.unobserve(el);
    }
    undo?.();
  };
}

export { gsap, ScrollTrigger };
