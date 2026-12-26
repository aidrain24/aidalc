/**
 * Fire a GA4 event through the existing gtag setup (see
 * GoogleAnalytics.tsx). No-ops silently when gtag is unavailable
 * (blocked, not loaded yet, or GA disabled), so tracking can never
 * break a tap or a download.
 */
export function trackEvent(
  name: string,
  params?: Record<string, string | number>
): void {
  try {
    window.gtag?.("event", name, params ?? {});
  } catch {
    // Analytics must never break the page.
  }
}
