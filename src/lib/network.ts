type Connection = { saveData?: boolean; effectiveType?: string };

/**
 * True when the visitor should get the light version of the site: Data Saver
 * is on, the connection is 2G or 3G class, or the browser reports a
 * reduced-data preference. Heavy extras (the hero video, route prefetching)
 * are skipped then.
 */
export function prefersLightData(): boolean {
  const conn = (navigator as Navigator & { connection?: Connection }).connection;
  if (conn?.saveData) return true;
  if (/(^|-)[23]g$/.test(conn?.effectiveType ?? '')) return true;
  return window.matchMedia('(prefers-reduced-data: reduce)').matches;
}
