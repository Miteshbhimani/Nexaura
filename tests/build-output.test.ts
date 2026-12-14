// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { getPublicRoutes, productPath } from '@/routing/routes';
import { products } from '@/data/catalogue';

const dist = path.resolve(process.cwd(), 'dist');
const built = existsSync(path.join(dist, 'index.html'));

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
};

function pageFile(routePath: string): string {
  if (routePath === '/') return path.join(dist, 'index.html');
  return path.join(dist, routePath.replace(/^\//, ''), 'index.html');
}

function readPage(routePath: string): string {
  return readFileSync(pageFile(routePath), 'utf8');
}

function dom(html: string): Document {
  return new JSDOM(html).window.document;
}

function canonicals(document: Document): string[] {
  return [...document.querySelectorAll('link[rel="canonical"]')].map(
    (element) => element.getAttribute('href') ?? '',
  );
}

function jsonLd(document: Document): Record<string, unknown>[] {
  return [...document.querySelectorAll('script[type="application/ld+json"]')].map((element) =>
    JSON.parse(element.textContent ?? '{}'),
  );
}

describe.skipIf(!built)('built site output', () => {
  let server: Server;
  let base = '';

  beforeAll(async () => {
    server = createServer((request, response) => {
      const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://local').pathname);
      let target = path.join(dist, pathname);
      if (!target.startsWith(dist)) {
        response.writeHead(403).end();
        return;
      }
      if (!existsSync(target) && existsSync(`${target}.html`)) target = `${target}.html`;
      if (existsSync(target) && statSync(target).isDirectory()) target = path.join(target, 'index.html');
      if (!existsSync(target)) {
        const notFound = path.join(dist, '404.html');
        response.writeHead(404, { 'Content-Type': CONTENT_TYPES['.html'] });
        response.end(existsSync(notFound) ? readFileSync(notFound) : 'Not found');
        return;
      }
      response.writeHead(200, {
        'Content-Type': CONTENT_TYPES[path.extname(target)] ?? 'application/octet-stream',
      });
      response.end(readFileSync(target));
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    base = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  it('prerenders every public route, derived from the catalogue', () => {
    const routes = getPublicRoutes();
    expect(routes).toHaveLength(products.length + 5);
    for (const route of routes) {
      expect(existsSync(pageFile(route.path)), `${route.path} should be prerendered`).toBe(true);
    }
  });

  it('has exactly one absolute canonical per indexable page', () => {
    const origin = canonicals(dom(readPage('/')))[0]?.replace(/\/$/, '');
    expect(origin).toMatch(/^https?:\/\//);
    for (const route of getPublicRoutes()) {
      const found = canonicals(dom(readPage(route.path)));
      expect(found, `${route.path} canonical count`).toHaveLength(1);
      expect(found[0]).toBe(`${origin}${route.path}`);
    }
  });

  it('gives every product a unique title, description and product image', () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const origin = canonicals(dom(readPage('/')))[0]?.replace(/\/$/, '');

    for (const product of products) {
      const page = readPage(productPath(product.slug));
      const document = dom(page);
      const title = document.querySelector('title')?.textContent ?? '';
      const description =
        document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
      expect(titles.has(title), `duplicate title: ${title}`).toBe(false);
      expect(descriptions.has(description), `duplicate description for ${product.slug}`).toBe(false);
      titles.add(title);
      descriptions.add(description);
      expect(document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
        `${origin}${product.image}`,
      );
    }
  });

  it('parses JSON-LD and omits unavailable commercial fields', () => {
    for (const route of getPublicRoutes()) {
      const blocks = jsonLd(dom(readPage(route.path)));
      expect(blocks.length).toBeGreaterThan(0);
      for (const block of blocks) {
        const serialized = JSON.stringify(block);
        expect(serialized).not.toMatch(/"(offers|price|priceCurrency|aggregateRating|review|manufacturer|sku)"/);
      }
      if (route.kind === 'product') {
        const types = blocks.map((block) => block['@type']);
        expect(types).toContain('Product');
        expect(types).toContain('BreadcrumbList');
      }
    }
  });

  it('generates a sitemap covering exactly the public routes', () => {
    const xml = readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
    const origin = canonicals(dom(readPage('/')))[0]?.replace(/\/$/, '');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    expect(new Set(locs)).toEqual(new Set(getPublicRoutes().map((route) => `${origin}${route.path}`)));
    expect(locs).toHaveLength(getPublicRoutes().length);
  });

  it('writes robots.txt with an absolute sitemap reference', () => {
    const origin = canonicals(dom(readPage('/')))[0]?.replace(/\/$/, '');
    const robots = readFileSync(path.join(dist, 'robots.txt'), 'utf8');
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
    expect(robots).toContain('Disallow: /dev/');
  });

  it('links every product from the catalogue page', () => {
    const document = dom(readPage('/products'));
    const hrefs = new Set(
      [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
    );
    for (const product of products) {
      expect(hrefs.has(productPath(product.slug)), `${product.slug} should be linked`).toBe(true);
    }
  });

  it('renders product content without depending on JavaScript', () => {
    const page = readPage('/products/hdpe-pipe');
    const document = dom(page);
    expect(document.querySelector('h1')?.textContent).toContain('HDPE Pipe');
    expect(document.querySelector('img[alt="HDPE Pipe"]')).not.toBeNull();
    expect(document.querySelector('a[href^="/contact?intent=quote"]')).not.toBeNull();
    expect(page).not.toContain('opacity:0');
  });

  it('marks the error document noindex', () => {
    const document = dom(readFileSync(path.join(dist, '404.html'), 'utf8'));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex,follow',
    );
    expect(document.querySelector('h1')?.textContent).toContain('Page not found');
  });

  it('serves valid resources with 200 and correct content types', async () => {
    const checks: Array<[string, number, string]> = [
      ['/products/hdpe-pipe', 200, 'text/html'],
      ['/images/catalogue/hdpe-pipe.webp', 200, 'image/webp'],
      ['/NEXAURA_POLYPLAST_CATALOGUE.pdf', 200, 'application/pdf'],
      ['/sitemap.xml', 200, 'application/xml'],
      ['/robots.txt', 200, 'text/plain'],
    ];
    for (const [url, status, type] of checks) {
      const response = await fetch(`${base}${url}`);
      expect(response.status, url).toBe(status);
      expect(response.headers.get('content-type') ?? '', url).toContain(type);
    }
  });

  it('returns real 404s for unknown pages and missing assets', async () => {
    for (const url of [
      '/products/unknown-product',
      '/unrelated-missing-page',
      '/assets/missing.js',
      '/images/catalogue/missing.webp',
    ]) {
      const response = await fetch(`${base}${url}`);
      expect(response.status, url).toBe(404);
      const body = await response.text();
      // Must be the error document, never the homepage rendered with a 200.
      expect(body).not.toContain('id="hero-heading"');
    }
  });

  it('serves a parameterized enquiry URL directly', async () => {
    const response = await fetch(`${base}/contact?intent=quote&product=com-green&size=150+mm%2C+15+m+coil`);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    expect(await response.text()).toContain('Request a quote');
  });
});
