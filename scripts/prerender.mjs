import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';

const root = process.cwd();
const dist = path.join(root, 'dist');
const origin = (process.env.VITE_PUBLIC_ORIGIN || 'http://localhost:4173').replace(/\/+$/, '');
const allowLocal = process.env.ALLOW_LOCAL_ORIGIN === '1';
const isLocal = /(^https?:\/\/)?(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?$/i.test(origin) ||
  /example\.(com|org|net)$/i.test(origin) ||
  /your-domain/i.test(origin);

if (isLocal && !allowLocal) {
  console.error(
    `\n[prerender] Refusing to publish placeholder origin "${origin}".\n` +
      '  Set VITE_PUBLIC_ORIGIN to the production origin, or run with ALLOW_LOCAL_ORIGIN=1 for a local verification build.\n',
  );
  process.exit(1);
}

if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('[prerender] dist/index.html not found. Run `vite build` first.');
  process.exit(1);
}

const template = await readFile(path.join(dist, 'index.html'), 'utf8');

function injectPage(templateHtml, html, head) {
  let out = templateHtml;
  out = out.replace(/<title>[\s\S]*?<\/title>\s*/i, '');
  out = out.replace(/<meta[^>]*data-seo-managed[^>]*>\s*/gi, '');
  out = out.replace(/<link[^>]*data-seo-managed[^>]*>\s*/gi, '');
  out = out.replace(/<script[^>]*data-seo-managed[\s\S]*?<\/script>\s*/gi, '');
  if (!out.includes('<div id="root"></div>')) {
    throw new Error('Could not find the empty React root in dist/index.html');
  }
  out = out.replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  return out.replace('</head>', `    ${head}\n  </head>`);
}

function escapeXml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const server = await createServer({
  root,
  mode: 'production',
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true },
});

try {
  const { render } = await server.ssrLoadModule('/src/entry-server.tsx');
  const { getPublicRoutes, validateRoutes } = await server.ssrLoadModule('/src/routing/routes.ts');
  const { products } = await server.ssrLoadModule('/src/data/catalogue.ts');

  const problems = validateRoutes();
  for (const product of products) {
    if (!existsSync(path.join(root, 'public', product.image.replace(/^\//, '')))) {
      problems.push(`Missing product image for ${product.slug}: ${product.image}`);
    }
  }
  if (problems.length) {
    console.error(`[prerender] Catalogue integrity failed:\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }

  const routes = getPublicRoutes();
  const rendered = [];

  for (const route of routes) {
    const { html, head } = render(route.path, origin);
    const page = injectPage(template, html, head);
    const output =
      route.path === '/'
        ? path.join(dist, 'index.html')
        : path.join(dist, route.path.replace(/^\//, ''), 'index.html');
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, page);
    rendered.push(route.path);
  }

  // Custom 404 document for static hosts.
  const notFound = render('/404', origin);
  await writeFile(path.join(dist, '404.html'), injectPage(template, notFound.html, notFound.head));

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...rendered.map((routePath) => `  <url>\n    <loc>${escapeXml(`${origin}${routePath}`)}</loc>\n  </url>`),
    '</urlset>',
    '',
  ].join('\n');
  await writeFile(path.join(dist, 'sitemap.xml'), sitemap);

  const robots = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /*?',
    'Disallow: /dev/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
  await writeFile(path.join(dist, 'robots.txt'), robots);

  console.log(
    `[prerender] ${rendered.length} pages + 404.html, sitemap.xml and robots.txt written for ${origin}`,
  );
} finally {
  await server.close();
}
