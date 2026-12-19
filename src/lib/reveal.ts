/*
 * Plays a paused GSAP animation once, when its trigger scrolls into view.
 * Used for simple "reveal once" entrances in place of ScrollTrigger's
 * `once: true`: ScrollTrigger measures every trigger's position when it is
 * created and again on every refresh, which forces a layout each time, while
 * an IntersectionObserver reads nothing on the main thread.
 *
 * `start` matches ScrollTrigger's "top N%": the animation plays when the
 * trigger's top edge rises above N% of the viewport height. The observer's
 * root reaches far above the viewport, so a trigger that is already past
 * (a page opened half-way down, a jump to an anchor) plays at once.
 * Returns a cleanup function.
 */
type Entry = { anim: gsap.core.Animation };
const observers = new Map<number, { io: IntersectionObserver; entries: Map<Element, Entry[]> }>();

function observerFor(start: number) {
  let o = observers.get(start);
  if (!o) {
    const entries = new Map<Element, Entry[]>();
    const io = new IntersectionObserver(
      (records) => {
        for (const r of records) {
          if (!r.isIntersecting) continue;
          io.unobserve(r.target);
          entries.get(r.target)?.forEach((e) => e.anim.play());
          entries.delete(r.target);
        }
      },
      { rootMargin: `100000px 0px ${start - 100}% 0px` },
    );
    o = { io, entries };
    observers.set(start, o);
  }
  return o;
}

export function playOnEnter(trigger: Element | null, anim: gsap.core.Animation, start = 85): () => void {
  if (!trigger || !('IntersectionObserver' in window)) {
    anim.play();
    return () => {};
  }
  const { io, entries } = observerFor(start);
  const entry = { anim };
  const list = entries.get(trigger);
  if (list) list.push(entry);
  else {
    entries.set(trigger, [entry]);
    io.observe(trigger);
  }
  return () => {
    const rest = entries.get(trigger)?.filter((e) => e !== entry);
    if (rest?.length) entries.set(trigger, rest);
    else {
      entries.delete(trigger);
      io.unobserve(trigger);
    }
  };
}
