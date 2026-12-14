import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { RouteTree, type PageComponents } from '@/routing/RouteTree';
import { HomePage } from '@/pages/HomePage';
import { ProductsPage } from '@/pages/ProductsPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { AboutPage } from '@/pages/AboutPage';
import { ExportPage } from '@/pages/ExportPage';
import { ContactPage } from '@/pages/ContactPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { buildNotFoundMeta, buildPageMeta, renderHeadTags, type PageMeta } from '@/lib/seo';
import { matchRoute } from '@/routing/routes';

const serverPages: PageComponents = {
  home: HomePage,
  products: ProductsPage,
  product: ProductDetailPage,
  about: AboutPage,
  export: ExportPage,
  contact: ContactPage,
  notFound: NotFoundPage,
  // The development gallery is never prerendered.
  devGallery: () => null,
};

export interface RenderResult {
  html: string;
  meta: PageMeta;
  head: string;
}

/** Renders one public URL to HTML using the same React tree as the browser. */
export function render(url: string, origin?: string): RenderResult {
  const pathname = url.split('?')[0] || '/';
  const route = matchRoute(pathname);
  const meta = route ? buildPageMeta(route, origin) : buildNotFoundMeta(origin);

  const html = renderToString(
    <StaticRouter location={pathname}>
      <RouteTree pages={serverPages} />
    </StaticRouter>,
  );

  return { html, meta, head: renderHeadTags(meta, origin) };
}
