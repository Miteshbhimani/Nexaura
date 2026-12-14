import { Route, Routes, useParams } from 'react-router-dom';
import type { ElementType } from 'react';
import { SiteLayout } from '@/components/layout/SiteLayout';
import type { PageKey } from './routes';

export type PageComponents = Record<PageKey, ElementType>;

/** Remounts the product page when the slug changes so selection state cannot leak. */
function KeyedProduct({ Page }: { Page: ElementType }) {
  const { slug } = useParams();
  return <Page key={slug} />;
}

/** Router configuration shared by the browser and the prerenderer. */
export function RouteTree({ pages }: { pages: PageComponents }) {
  const Home = pages.home;
  const Products = pages.products;
  const Product = pages.product;
  const About = pages.about;
  const ExportPage = pages.export;
  const Contact = pages.contact;
  const NotFound = pages.notFound;

  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<KeyedProduct Page={Product} />} />
        <Route path="/about" element={<About />} />
        <Route path="/export" element={<ExportPage />} />
        <Route path="/contact" element={<Contact />} />
        {import.meta.env.DEV && <Route path="/dev/gallery" element={<pages.devGallery />} />}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
