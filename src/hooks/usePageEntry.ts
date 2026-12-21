import { useLayoutEffect } from 'react';

/**
 * Page set-up on arrival: start at the top (instantly, before the first paint;
 * the site otherwise scrolls smoothly) and, when given, show the page's title
 * in the tab, restoring the previous one on leaving.
 */
export function usePageEntry(title?: string) {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (!title) return;
    const prevTitle = document.title;
    document.title = title;
    return () => {
      document.title = prevTitle;
    };
  }, [title]);
}
