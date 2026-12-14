# Nexaura Polyplast — catalogue & enquiry website

Original B2B catalogue and enquiry site built with **React 19 + TypeScript + Vite 6**, **Tailwind CSS v4**, shadcn-style local UI primitives, React Router 7 and the `motion` package. All product photography, the logo and the source catalogue are bundled locally; the site does not depend on third-party image services.

## Setup

```bash
cd /home/miteshbhimani/Documents/nexaura
npm install
npm run dev          # http://127.0.0.1:5173
npm run typecheck    # tsc -b
npm run lint         # oxlint
npm test             # vitest (unit, enquiry journey and built-output checks)
npm run build        # tsc -b && vite build && prerender -> dist/
npm run preview      # serve the production build
```

Node 20+ is required. npm is the repository package manager (`package-lock.json` is committed).

### Public origin

Canonical URLs, Open Graph tags and `sitemap.xml` use `VITE_PUBLIC_ORIGIN`:

```bash
VITE_PUBLIC_ORIGIN=https://your-production-domain.example npm run build
```

The value must be the deployed origin (no trailing slash). The prerender step refuses localhost or placeholder origins unless `ALLOW_LOCAL_ORIGIN=1` is set for a local verification build:

```bash
ALLOW_LOCAL_ORIGIN=1 VITE_PUBLIC_ORIGIN=http://localhost:4173 npm run build
```

### Static generation and hosting

`npm run build` prerenders every public page (`/`, `/products`, `/about`, `/export`, `/contact` and all product pages), writes `sitemap.xml` and `robots.txt`, and emits `404.html`. The output in `dist/` is plain static files; no application server is required.

- **Vercel:** `vercel.json` uses `cleanUrls` and no catch-all rewrite, so `dist/<route>/index.html` is served and missing paths return a real 404.
- **Netlify / Cloudflare Pages:** `public/_redirects` serves existing files first and returns `404.html` with a 404 status for anything else.
- Query strings (`?product=…&size=…`, catalogue filters) resolve to the same clean page and are not part of the canonical URL.

Run `npm test` after a build to include the built-output checks (they are skipped when `dist/` is absent).

## Routes and paths

| Concern | Path |
| --- | --- |
| App entry | `src/main.tsx` → `src/index.css` |
| Routes / shell | `src/App.tsx`, `src/components/layout/SiteLayout.tsx` |
| Theme tokens | `src/index.css` (`:root` → `@theme inline`) |
| shadcn config | `components.json` (`css: src/index.css`, `@/components/ui`) |
| Aliases | `tsconfig.app.json` + `vite.config.ts` map `@/*` → `./src/*` |
| Gallery | `src/components/ui/product-rail-gallery.tsx` |
| Product demo (dev only) | `src/dev/demo.tsx`, `src/pages/DevGalleryPage.tsx` (`/dev/gallery`) |
| Typed catalogue | `src/data/products.json` → `src/types/catalogue.ts`, `src/data/catalogue.ts` |
| Product UI | `src/components/catalogue/`, `src/pages/` |
| Public assets | `public/images/catalogue/`, `public/NEXAURA_POLYPLAST_CATALOGUE.pdf` |
| Static output / 404 | `scripts/prerender.mjs`, `public/_redirects`, `vercel.json` |
| Routing and metadata | `src/routing/`, `src/lib/seo.ts`, `src/lib/site.ts` |
| Enquiry domain | `src/lib/enquiry.ts`, `src/lib/email.ts` |
| Extraction notes | `docs/extraction-notes.md` |
| External research and licences | `docs/external-content.md` |

## Automatic enquiry email (EmailJS)

1. Create a free account at <https://www.emailjs.com> and add a Gmail service connected to `nexaurapolyplast66@gmail.com`.
2. Create an email template with **To** set to `{{to_email}}` (or the Gmail address directly), **Subject** set to `{{subject}}`, and **Reply-To** set to `{{email}}`.
3. Paste the prepared template into the template body:
   - HTML: `docs/emailjs-template.html`
   - Plain text: `docs/emailjs-template.txt`

   It uses the variables `{{product}}`, `{{size}}`, `{{quantity}}`, `{{name}}`, `{{company}}`, `{{phone}}`, `{{email}}`, `{{location}}` and `{{requirements}}` (plus `{{to_email}}`, `{{subject}}` and `{{message}}`).
4. Copy `.env.example` to `.env` and fill in `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY`. `.env` is git-ignored; add the same variables to your host's environment settings for deployments.
5. Restart the dev server (or redeploy) so Vite picks up the new variables.

Without those variables the form cannot send and shows an error with the direct phone and email contacts. After a successful EmailJS response the page shows “Enquiry sent.”; a failed send keeps the buyer's input and shows the same contact options.

## Catalogue sourcing rules used on the site

- Suction hose sizes are displayed in **millimetres** (as printed in the catalogue) and coil lengths in **metres**. The separate 150 mm / 30 m and 150 mm / 15 m configurations are retained.
- Weight ranges are only shown with an explicit `kg` unit and a visible page reference. Pages 3–7 (five suction series) and page 9 (braided and heavy-duty hose) were checked visually against `source/pages/`.
- Rigid PVC fittings (p. 12), SWR Selffit (p. 13), SWR Ringfit (p. 14) and HDPE (p. 15) deliberately publish **no** size, box-quantity, pressure or SDR values; those pages are linked instead. A named standard is not presented as a certificate.
- No prices, certifications, client logos, factory-capability claims, stock or delivery promises are published.
- Enquiries are a request-for-quote workflow. The form validates locally and sends the enquiry to `nexaurapolyplast66@gmail.com` through EmailJS when credentials are configured; otherwise it prepares an encoded `mailto:` draft and never claims a message was sent. WhatsApp uses the confirmed number `+91 99251 27259` and is shown as an icon-only button.
- Contact details and the office/unit distinction come from the supplied brief and catalogue page 16.

## Values still awaiting confirmation before launch

- Preferred spelling of the Jamnagar–Rajkot location (the catalogue prints "Radhe Indusrial zone") and any map URLs.
- Which phone number is registered for WhatsApp Business (if WhatsApp is wanted at all).
- Approval to publish catalogue rates, if ever required.
- Visual verification of pages 10–15 tables beyond the references already linked (the site intentionally defers these to the PDF).

## Design direction

Generated with the installed `ui-ux-pro-max` skill (B2B industrial sourcing/catalogue, low variance and motion). All pages follow the [Tailgrids Saasly](https://tailgrids.com/templates/saasly) component language: centred sky-gradient page heroes, category strip, feature and use-case cards, rounded filter/form cards, FAQ accordion, CTA band and a four-column footer. These are original implementations of the same patterns — no template source, pricing, testimonials, client logos or invented metrics are used. The current direction is an industrial catalogue: warm paper (`#F5F3ED`), ink (`#17201E`) and deep green (`#205645`), with monospaced specification labels, tabular numerals, fine rules and a shared motion language (CSS transitions plus Motion for the layout-level interactions). Tokens live on `:root` so the gallery's `document.body` portal inherits foreground, muted-foreground, card, border and ring values.

`npx shadcn@latest init --template vite --base radix -p nova --yes --force --no-reinstall` was used to establish `components.json`; the generated CSS path and aliases were verified, then the Nexaura palette was restored in `src/index.css`.

## Verification

The latest checks and their results are recorded in `docs/verification.md`.
