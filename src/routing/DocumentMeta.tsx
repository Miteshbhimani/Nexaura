import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { applyPageMeta, buildNotFoundMeta, buildPageMeta } from '@/lib/seo';
import { matchRoute } from './routes';

/**
 * Keeps document metadata in sync with client navigation, including removing
 * route-specific tags (for example Product schema) when leaving a page.
 */
export function DocumentMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const route = matchRoute(pathname);
    applyPageMeta(route ? buildPageMeta(route) : buildNotFoundMeta());
  }, [pathname]);

  return null;
}
