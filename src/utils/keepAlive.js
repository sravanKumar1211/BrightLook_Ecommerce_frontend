/**
 * Keep-alive "cron": pings the backend /health endpoint every 3 minutes.
 *
 * Why: the API runs on Render's free plan, which sleeps after ~15 min without traffic
 * (the next request then takes 30-60 s). While the site is open in a browser this keeps
 * the API warm. NOTE: a browser job only runs while a tab is open; for 24/7 keep-alive
 * use the backend self-ping or an external monitor (see README / chat notes).
 */
const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const INTERVAL_MS = 3 * 60 * 1000; // 3 minutes

export function pingBackend() {
  if (!API_ORIGIN) return Promise.resolve(); // dev uses the Vite proxy; nothing to keep warm
  return fetch(`${API_ORIGIN}/health`, { mode: 'no-cors', cache: 'no-store', keepalive: true }).catch(() => {});
}

let timer = null;

export function startKeepAlive() {
  if (timer || typeof window === 'undefined') return () => {};
  pingBackend(); // wake it immediately on page load
  timer = setInterval(pingBackend, INTERVAL_MS);
  // when the tab becomes visible again after being idle, ping right away
  const onVisible = () => { if (document.visibilityState === 'visible') pingBackend(); };
  document.addEventListener('visibilitychange', onVisible);
  return () => { clearInterval(timer); timer = null; document.removeEventListener('visibilitychange', onVisible); };
}
