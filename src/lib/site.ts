/** Public site origin used for canonical URLs, Open Graph tags and the sitemap. */
export const SITE_NAME = 'Nexaura Polyplast';

/**
 * Clearly marked local origin used only when VITE_PUBLIC_ORIGIN is not set.
 * Release builds must set VITE_PUBLIC_ORIGIN (see README).
 */
export const LOCAL_TEST_ORIGIN = 'http://localhost:4173';

export function getSiteOrigin(): string {
  const raw = (import.meta.env.VITE_PUBLIC_ORIGIN as string | undefined)?.trim();
  return (raw || LOCAL_TEST_ORIGIN).replace(/\/+$/, '');
}

/** True for localhost, loopback or obviously placeholder origins. */
export function isLocalOrPlaceholderOrigin(origin: string): boolean {
  return (
    /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?$/i.test(origin) ||
    /example\.(com|org|net)$/i.test(origin) ||
    /your-domain/i.test(origin)
  );
}
