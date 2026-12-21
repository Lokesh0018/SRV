import { useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { gsap, setupWhenNear } from '../lib/scrollTrigger';

/** Default media: animate only for visitors who haven't asked for reduced motion. */
const MOTION_OK = '(prefers-reduced-motion: no-preference)';

type Conditions = Record<string, boolean>;

type MotionSceneOptions = {
  /**
   * Build the scene only once the element comes near the screen (setupWhenNear).
   * Use it for scroll-driven scenes below the fold: creating a ScrollTrigger
   * measures the page, and doing that for every section at mount was the
   * largest JS cost of a phone page load.
   */
  lazy?: boolean;
  /**
   * The media query the scene runs under, or a map of named queries; with a
   * map the scene receives which of them currently match. GSAP rebuilds the
   * scene when the result changes.
   */
  media?: string | Record<string, string>;
  /** Rebuild the scene when these change (as for useLayoutEffect). */
  deps?: DependencyList;
};

/**
 * Runs a GSAP scene for one component. The scene's selectors are scoped to
 * the element (gsap.context), it runs only while `media` matches (reduced
 * motion by default), and everything it created, plus any cleanup it returns,
 * is undone on unmount. This replaces the same context + matchMedia + revert
 * block that every animated section used to repeat.
 */
export function useMotionScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  scene: (el: T, conditions: Conditions) => void | (() => void),
  { lazy = false, media = MOTION_OK, deps = [] }: MotionSceneOptions = {},
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = () => {
      const ctx = gsap.context(() => {
        gsap.matchMedia().add(media, (context) => scene(el, (context.conditions ?? {}) as Conditions));
      }, el);
      return () => ctx.revert();
    };
    return lazy ? setupWhenNear(el, start) : start();
    // the caller lists what the scene depends on; the scene itself is
    // recreated on every render, so it can't be a dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
