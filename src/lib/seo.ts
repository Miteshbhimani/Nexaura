import {
  categoryById,
  company,
  getProduct,
  getProductTechnicalProfile,
  products,
  variantSizeLabel,
} from '@/data/catalogue';
import type { CatalogueProduct } from '@/types/catalogue';
import type { SiteRoute, StaticPageKey } from '@/routing/routes';
import { SITE_NAME, getSiteOrigin } from './site';

export interface PageMeta {
  /** Canonical path. Empty for error pages, which are noindex. */
  path: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  type: 'website' | 'product';
  robots: 'index,follow' | 'noindex,follow';
  jsonLd: Record<string, unknown>[];
}

const BRAND_IMAGE = '/images/context/office-exterior.webp';
const BRAND_IMAGE_ALT = 'Nexaura Polyplast office and warehouse in Rajkot, Gujarat';

const STATIC_META: Record<StaticPageKey, { title: string; description: string }> = {
  home: {
    title: `${SITE_NAME} — PVC & HDPE Piping Products`,
    description:
      'Nexaura Polyplast supplies PVC suction hoses, braided and garden pipes, rigid PVC fittings, SWR systems and HDPE pipes to wholesalers, distributors, agriculture and industry.',
  },
  products: {
    title: `PVC & HDPE Piping Products Catalogue | ${SITE_NAME}`,
    description: `Browse ${products.length} catalogue records across six ranges: PVC suction hoses, PVC hoses and pipes, rigid PVC fittings, SWR Selffit, SWR Ringfit and HDPE pipes.`,
  },
  about: {
    title: `About ${SITE_NAME} | Piping Products Manufacturer & Supplier`,
    description:
      'Nexaura Polyplast manufactures, sources and supplies PVC and HDPE piping products, fittings and hoses from its unit in Metoda, Rajkot, Gujarat.',
  },
  export: {
    title: `Export Enquiries | ${SITE_NAME}`,
    description:
      'Export enquiries for PVC and HDPE piping products, hoses and fittings. Packing, documentation, ports and shipping terms are confirmed for each order.',
  },
  contact: {
    title: `Request a Quote | ${SITE_NAME}`,
    description:
      'Send a product enquiry to Nexaura Polyplast, or call and email the team directly. Tell us the product, size, quantity and delivery location.',
  },
};

function absoluteUrl(origin: string, path: string): string {
  if (!path) return origin;
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).trimEnd()}…`;
}

function sizeSummary(product: CatalogueProduct): string {
  if (!product.variants?.length) return '';
  const unique = [...new Set(product.variants.map(variantSizeLabel))];
  const shown = unique.slice(0, 4).join(', ');
  return unique.length > 4 ? `${shown} and more` : shown;
}

function organizationJsonLd(origin: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: SITE_NAME,
    url: `${origin}/`,
    logo: absoluteUrl(origin, '/images/catalogue/nexaura-logo.webp'),
    image: absoluteUrl(origin, BRAND_IMAGE),
    email: company.email,
    telephone: company.phones[0].href.replace(/^tel:/, ''),
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        '506, Icon World Trade, Opp Nand Empire, Near Patidar Chowk, Sadhuvaswani Road',
      addressLocality: 'Rajkot',
      addressRegion: 'Gujarat',
      postalCode: '360005',
      addressCountry: 'IN',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: company.phones[0].href.replace(/^tel:/, ''),
        email: company.email,
        areaServed: 'IN',
        availableLanguage: ['en', 'gu', 'hi'],
      },
    ],
  };
}

function productJsonLd(
  product: CatalogueProduct,
  meta: PageMeta,
  origin: string,
): Record<string, unknown> {
  const category = categoryById.get(product.category);
  const technical = getProductTechnicalProfile(product);
  const sizes = sizeSummary(product);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    url: absoluteUrl(origin, meta.path),
    image: [absoluteUrl(origin, product.image)],
    description: meta.description,
    category: category?.label ?? product.category,
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Material', value: technical.material },
      {
        '@type': 'PropertyValue',
        name: 'Jointing or reinforcement',
        value: technical.reinforcementOrJoint,
      },
      ...(sizes
        ? [{ '@type': 'PropertyValue', name: 'Available sizes', value: sizes }]
        : []),
    ],
  };
}

function breadcrumbJsonLd(
  product: CatalogueProduct,
  meta: PageMeta,
  origin: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${origin}/products` },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: absoluteUrl(origin, meta.path),
      },
    ],
  };
}

export function buildNotFoundMeta(origin = getSiteOrigin()): PageMeta {
  return {
    path: '',
    title: `Page Not Found | ${SITE_NAME}`,
    description:
      'The page you asked for does not exist. Browse the Nexaura Polyplast catalogue or return to the homepage.',
    image: BRAND_IMAGE,
    imageAlt: BRAND_IMAGE_ALT,
    type: 'website',
    robots: 'noindex,follow',
    jsonLd: [organizationJsonLd(origin)],
  };
}

export function buildPageMeta(route: SiteRoute, origin = getSiteOrigin()): PageMeta {
  if (route.kind === 'product') {
    const product = getProduct(route.slug);
    if (!product) return buildNotFoundMeta(origin);

    const category = categoryById.get(product.category);
    const technical = getProductTechnicalProfile(product);
    const sizes = sizeSummary(product);
    const description = truncate(
      [
        `${product.name}${category ? ` (${category.label})` : ''}.`,
        sizes ? `Available sizes: ${sizes}.` : 'Sizes and fitting details on enquiry.',
        `Material: ${technical.material}.`,
        'Request a quotation from Nexaura Polyplast.',
      ].join(' '),
      185,
    );

    const meta: PageMeta = {
      path: route.path,
      title: `${product.name} | ${category?.shortLabel ?? 'Products'} | ${SITE_NAME}`,
      description,
      image: product.image,
      imageAlt: `${product.name} from the Nexaura Polyplast catalogue`,
      type: 'product',
      robots: 'index,follow',
      jsonLd: [],
    };
    meta.jsonLd = [
      organizationJsonLd(origin),
      productJsonLd(product, meta, origin),
      breadcrumbJsonLd(product, meta, origin),
    ];
    return meta;
  }

  const copy = STATIC_META[route.page];
  return {
    path: route.path,
    title: copy.title,
    description: copy.description,
    image: BRAND_IMAGE,
    imageAlt: BRAND_IMAGE_ALT,
    type: 'website',
    robots: 'index,follow',
    jsonLd: [organizationJsonLd(origin)],
  };
}

/** Escapes characters that could terminate an inline JSON-LD script. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** Head tags for a prerendered page (server-side string form). */
export function renderHeadTags(meta: PageMeta, origin = getSiteOrigin()): string {
  const url = meta.path ? absoluteUrl(origin, meta.path) : undefined;
  const image = absoluteUrl(origin, meta.image);

  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" data-seo-managed />`,
    `<meta name="robots" content="${meta.robots}" data-seo-managed />`,
    url ? `<link rel="canonical" href="${escapeHtml(url)}" data-seo-managed />` : '',
    `<meta property="og:type" content="${meta.type}" data-seo-managed />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" data-seo-managed />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" data-seo-managed />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" data-seo-managed />`,
    url ? `<meta property="og:url" content="${escapeHtml(url)}" data-seo-managed />` : '',
    `<meta property="og:image" content="${escapeHtml(image)}" data-seo-managed />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" data-seo-managed />`,
    `<meta name="twitter:card" content="summary_large_image" data-seo-managed />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" data-seo-managed />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" data-seo-managed />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" data-seo-managed />`,
    ...meta.jsonLd.map(
      (jsonLd) =>
        `<script type="application/ld+json" data-seo-managed>${serializeJsonLd(jsonLd)}</script>`,
    ),
  ];

  return tags.filter(Boolean).join('\n    ');
}

/** Applies metadata to the live document, replacing anything from the previous route. */
export function applyPageMeta(meta: PageMeta, origin = getSiteOrigin()): void {
  if (typeof document === 'undefined') return;

  document.title = meta.title;
  const head = document.head;
  head.querySelectorAll('[data-seo-managed]').forEach((element) => element.remove());

  const url = meta.path ? absoluteUrl(origin, meta.path) : undefined;
  const image = absoluteUrl(origin, meta.image);

  const mark = <T extends HTMLElement>(element: T): T => {
    element.setAttribute('data-seo-managed', '');
    return element;
  };

  const addMeta = (attribute: 'name' | 'property', key: string, content: string) => {
    const element = document.createElement('meta');
    element.setAttribute(attribute, key);
    element.content = content;
    head.append(mark(element));
  };

  addMeta('name', 'description', meta.description);
  addMeta('name', 'robots', meta.robots);
  if (url) {
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = url;
    head.append(mark(canonical));
  }
  addMeta('property', 'og:type', meta.type);
  addMeta('property', 'og:site_name', SITE_NAME);
  addMeta('property', 'og:title', meta.title);
  addMeta('property', 'og:description', meta.description);
  if (url) addMeta('property', 'og:url', url);
  addMeta('property', 'og:image', image);
  addMeta('property', 'og:image:alt', meta.imageAlt);
  addMeta('name', 'twitter:card', 'summary_large_image');
  addMeta('name', 'twitter:title', meta.title);
  addMeta('name', 'twitter:description', meta.description);
  addMeta('name', 'twitter:image', image);

  for (const jsonLd of meta.jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = serializeJsonLd(jsonLd);
    head.append(mark(script));
  }
}
