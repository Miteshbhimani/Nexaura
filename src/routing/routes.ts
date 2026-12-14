import { products } from '@/data/catalogue';

/** Every page that the router can render. */
export type PageKey =
  | 'home'
  | 'products'
  | 'product'
  | 'about'
  | 'export'
  | 'contact'
  | 'notFound'
  | 'devGallery';

/** Pages that are addressable at a fixed public path. */
export type StaticPageKey = 'home' | 'products' | 'about' | 'export' | 'contact';

export interface PageRoute {
  kind: 'page';
  path: string;
  page: StaticPageKey;
}

export interface ProductRouteEntry {
  kind: 'product';
  path: string;
  slug: string;
}

export type SiteRoute = PageRoute | ProductRouteEntry;

export const pageRoutes: PageRoute[] = [
  { kind: 'page', path: '/', page: 'home' },
  { kind: 'page', path: '/products', page: 'products' },
  { kind: 'page', path: '/about', page: 'about' },
  { kind: 'page', path: '/export', page: 'export' },
  { kind: 'page', path: '/contact', page: 'contact' },
];

export function productPath(slug: string): string {
  return `/products/${slug}`;
}

export function productRoutes(): ProductRouteEntry[] {
  return products.map((product) => ({
    kind: 'product',
    path: productPath(product.slug),
    slug: product.slug,
  }));
}

/** The complete public route set used for prerendering and the sitemap. */
export function getPublicRoutes(): SiteRoute[] {
  return [...pageRoutes, ...productRoutes()];
}

/** Strips query/hash and trailing slashes so links, canonicals and routes agree. */
export function normalizePathname(input: string): string {
  const path = input.split('?')[0].split('#')[0];
  if (path.length > 1) return path.replace(/\/+$/, '') || '/';
  return path || '/';
}

/** Resolves a pathname to a route. Unknown paths return undefined. */
export function matchRoute(input: string): SiteRoute | undefined {
  const pathname = normalizePathname(input);
  const page = pageRoutes.find((route) => route.path === pathname);
  if (page) return page;

  const prefix = '/products/';
  if (pathname.startsWith(prefix)) {
    const rest = pathname.slice(prefix.length);
    if (rest && !rest.includes('/')) {
      return { kind: 'product', path: productPath(rest), slug: decodeURIComponent(rest) };
    }
  }
  return undefined;
}

/** Build-time integrity checks for the route/catalogue relationship. */
export function validateRoutes(): string[] {
  const problems: string[] = [];
  const slugs = new Set<string>();

  for (const product of products) {
    if (slugs.has(product.slug)) problems.push(`Duplicate product slug: ${product.slug}`);
    slugs.add(product.slug);
    if (!product.slug.trim()) problems.push('Product with an empty slug');
  }

  for (const route of pageRoutes) {
    if (route.path !== '/' && route.path.endsWith('/')) {
      problems.push(`Route must not end with a slash: ${route.path}`);
    }
  }

  return problems;
}
