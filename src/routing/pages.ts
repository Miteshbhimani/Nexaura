import { createElement, type ComponentType } from 'react';
import { matchRoute, type PageKey } from './routes';

export type PreloadablePage = ComponentType & { preload: () => Promise<void> };

/**
 * A lazy route component whose promise can be resolved before hydration.
 * React.lazy always suspends on its first render, even when its module is
 * already cached, which makes hydration discard the prerendered HTML. This
 * wrapper renders synchronously once `preload()` has resolved.
 */
function createLazyPage(loader: () => Promise<{ default: ComponentType }>): PreloadablePage {
  let resolved: ComponentType | null = null;
  let pending: Promise<void> | null = null;

  const preload = () => {
    if (resolved) return Promise.resolve();
    pending ??= loader().then((module) => {
      resolved = module.default;
    });
    return pending;
  };

  const Page = (props: Record<string, unknown>) => {
    if (resolved) return createElement(resolved, props);
    throw preload();
  };

  return Object.assign(Page, { preload });
}

export const clientPages: Record<PageKey, PreloadablePage> = {
  home: createLazyPage(async () => ({ default: (await import('@/pages/HomePage')).HomePage })),
  products: createLazyPage(async () => ({ default: (await import('@/pages/ProductsPage')).ProductsPage })),
  product: createLazyPage(async () => ({ default: (await import('@/pages/ProductDetailPage')).ProductDetailPage })),
  about: createLazyPage(async () => ({ default: (await import('@/pages/AboutPage')).AboutPage })),
  export: createLazyPage(async () => ({ default: (await import('@/pages/ExportPage')).ExportPage })),
  contact: createLazyPage(async () => ({ default: (await import('@/pages/ContactPage')).ContactPage })),
  notFound: createLazyPage(async () => ({ default: (await import('@/pages/NotFoundPage')).NotFoundPage })),
  devGallery: createLazyPage(async () => ({ default: (await import('@/pages/DevGalleryPage')).DevGalleryPage })),
};

export function pageKeyForPath(pathname: string): PageKey {
  const route = matchRoute(pathname);
  if (!route) return 'notFound';
  return route.kind === 'product' ? 'product' : route.page;
}

/** Resolves the chunk for a path before hydration so no Suspense boundary is hit. */
export async function preloadRoute(pathname: string): Promise<void> {
  await clientPages[pageKeyForPath(pathname)].preload();
}
