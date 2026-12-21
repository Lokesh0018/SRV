import { useLayoutEffect } from 'react';

/**
 * Page set-up on arrival: start at the top, instantly and before the first
 * paint (the site otherwise scrolls smoothly). The tab title and the rest of
 * the head come from src/seo (RouteMeta).
 */
export function usePageEntry() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);
}
