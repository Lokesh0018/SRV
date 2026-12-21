type Connection = { saveData?: boolean; effectiveType?: string; downlink?: number };

const connection = () => (navigator as Navigator & { connection?: Connection }).connection;

/**
 * True when the visitor should get the light version of the site: Data Saver
 * is on, the connection is 2G or 3G class, or the browser reports a
 * reduced-data preference. Heavy extras (the hero video, route prefetching)
 * are skipped then.
 */
export function prefersLightData(): boolean {
  const conn = connection();
  if (conn?.saveData) return true;
  if (/(^|-)[23]g$/.test(conn?.effectiveType ?? '')) return true;
  return window.matchMedia('(prefers-reduced-data: reduce)').matches;
}

/**
 * True when the browser estimates the connection at under 5 Mbps (a slow 4G
 * phone, typically). Only Chromium browsers report this; elsewhere it is false.
 * Used to keep heavy downloads from running while nobody can see them.
 */
export function isSlowConnection(): boolean {
  const downlink = connection()?.downlink;
  return typeof downlink === 'number' && downlink > 0 && downlink < 5;
}
