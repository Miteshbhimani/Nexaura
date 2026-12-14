import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { ProductCard } from '@/components/catalogue/ProductCard';
import {
  categories,
  categoryById,
  company,
  featuredProducts,
  getProduct,
  products,
  variantLabel,
  variantSizeLabel,
} from '@/data/catalogue';

const FEATURED_SLUG = 'com-green';
const featured = getProduct(FEATURED_SLUG) ?? products[0];
const variants = featured.variants ?? [];

const diameters = variants
  .map((variant) => (variant.sizeMm != null ? variant.sizeMm : Number.NaN))
  .filter((value) => Number.isFinite(value)) as number[];
const diameterRange = diameters.length
  ? `${Math.min(...diameters)}–${Math.max(...diameters)} mm`
  : 'Sizes listed in the catalogue';

const SCENES = [
  { id: 'product', label: 'Product' },
  { id: 'detail', label: 'Surface detail' },
  { id: 'sizes', label: 'Sizes' },
] as const;
type SceneId = (typeof SCENES)[number]['id'];

const CAPTIONS: Record<SceneId, string> = {
  product: `${featured.name} in the Nexaura catalogue. Corrugated flexible PVC hose supplied in coils.`,
  detail:
    'Close-up of the same hose: a smooth inner bore with an encapsulated rigid PVC spiral helix that resists vacuum collapse.',
  sizes: `Catalogue sizes run ${diameterRange}. Choose a configuration to carry into your enquiry.`,
};


const ADVANTAGES = [
  {
    title: 'Catalogue-first selection',
    text: 'Specifications, sizes and units are published before you enquire, so shortlisting starts from facts.',
  },
  {
    title: 'Six ranges in one place',
    text: 'Suction hoses, PVC hoses and pipes, rigid fittings, SWR Selffit, SWR Ringfit and HDPE pipe.',
  },
  {
    title: 'Explicit measurements',
    text: 'Diameters, coil lengths and weight ranges carry their units, so two similar sizes stay distinguishable.',
  },
  {
    title: 'Direct enquiry route',
    text: 'A structured request carries the product, configuration, quantity and location to our team.',
  },
  {
    title: 'Export coordination',
    text: 'Packing, documentation, ports and shipping terms are confirmed for each destination.',
  },
  {
    title: 'Reference documents',
    text: 'The catalogue PDF and technical summaries support the quotation you receive.',
  },
];

const DRIVES = [
  {
    title: 'Clarity',
    text: 'Plain specifications and no unverified claims. A buyer should know exactly what they are asking for.',
  },
  {
    title: 'Reliability',
    text: 'One route from catalogue to quotation, with the complete configuration carried through.',
  },
  {
    title: 'Partnership',
    text: 'We coordinate sourcing and supply around your market, from a single range to a mixed shipment.',
  },
];

export function HomePage() {
  const [scene, setScene] = useState<SceneId>('product');
  const [variantIndex, setVariantIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const chosen = variants[variantIndex];
  const specHref = chosen
    ? `/products/${featured.slug}?size=${encodeURIComponent(variantLabel(chosen))}`
    : `/products/${featured.slug}`;
  const quoteHref = chosen
    ? `/contact?intent=quote&product=${featured.slug}&size=${encodeURIComponent(variantLabel(chosen))}`
    : `/contact?intent=quote&product=${featured.slug}`;

  const dark = scene === 'detail';

  const selectScene = (id: SceneId) => setScene(id);

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % SCENES.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + SCENES.length) % SCENES.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = SCENES.length - 1;
    else return;
    event.preventDefault();
    selectScene(SCENES[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      {/* Signature three-scene presentation. The first frame is complete without JavaScript. */}
      <section
        aria-labelledby="hero-heading"
        data-scene={scene}
        className={`relative border-b border-[var(--border)] transition-colors duration-[400ms] ${
          dark
            ? 'bg-[var(--foreground)] text-[var(--background)]'
            : 'bg-[var(--background)] text-[var(--foreground)]'
        }`}
      >
        <div className="site-container grid gap-8 py-10 md:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:grid-rows-[auto_1fr] lg:gap-x-12">
          <div className="lg:col-start-1 lg:row-start-1">
            <p className={`eyebrow ${dark ? 'text-[#a9c9b9]' : ''}`}>Sourcing &amp; supply · Rajkot</p>
            <h1 id="hero-heading" className="display-title mt-4">
              PVC and HDPE{' '}
              <span className={dark ? 'text-[#a9c9b9]' : 'text-[var(--accent)]'}>piping products</span>
            </h1>
            <p
              className={`mt-5 max-w-xl text-base leading-relaxed ${
                dark ? 'text-[#c9cec9]' : 'text-[var(--color-muted-foreground)]'
              }`}
            >
              A working catalogue for distributors, agriculture and industry. Recognise the range,
              inspect a product, then send a specification we can quote.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[var(--primary)] px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Explore products <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                to="/contact?intent=quote"
                className={`inline-flex min-h-12 items-center rounded-md border px-6 text-sm font-semibold transition-colors ${
                  dark
                    ? 'border-white/25 text-white hover:bg-white/10'
                    : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]'
                }`}
              >
                Request a quote
              </Link>
            </div>
          </div>

          {/* Image stage: one product, three viewing distances. */}
          <div
            data-stage
            className={`relative aspect-[4/3] overflow-hidden rounded-lg border lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:h-full lg:min-h-[30rem] ${
              dark ? 'border-white/15 bg-[#101715]' : 'border-[var(--border)] bg-[var(--card)]'
            }`}
          >
            <div
              data-layer="product"
              aria-hidden={scene !== 'product'}
              className={`absolute inset-0 transition-opacity duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                scene === 'product' ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={featured.image}
                alt={`${featured.name}, a coiled PVC suction hose from the Nexaura Polyplast catalogue`}
                width={602}
                height={450}
                className="h-full w-full object-contain p-6 sm:p-10"
                fetchPriority="high"
                decoding="async"
              />
            </div>

            <div
              data-layer="detail"
              aria-hidden="true"
              className={`absolute inset-0 overflow-hidden transition-opacity duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                scene === 'detail' ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={featured.image}
                alt=""
                width={602}
                height={450}
                loading="lazy"
                decoding="async"
                className="h-full w-full scale-[1.9] object-cover"
                style={{ transformOrigin: '50% 45%' }}
              />
              <span className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40" />
              <span className="absolute left-1/2 top-1/2 h-px w-24 -translate-x-1/2 -translate-y-1/2 bg-white/40" />
              <span className="absolute left-1/2 top-1/2 h-24 w-px -translate-x-1/2 -translate-y-1/2 bg-white/40" />
            </div>

            <div
              hidden={scene !== 'sizes'}
              className="absolute inset-0 overflow-auto bg-[var(--card)] text-[var(--foreground)]"
            >
              <div className="flex min-h-full flex-col justify-between gap-6 p-5 sm:p-7">
                <div>
                  <p className="mono-label text-[var(--color-muted-foreground)]">
                    Catalogue specification
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">{featured.name}</h2>
                  <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
                    {categoryById.get(featured.category)?.label ?? 'PVC hoses'} · {variants.length} listed
                    configurations
                  </p>

                  <label className="mt-5 block">
                    <span className="text-sm font-medium">Configuration</span>
                    <select
                      id="hero-variant"
                      name="variant"
                      value={variantIndex}
                      onChange={(event) => setVariantIndex(Number(event.target.value))}
                      className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm"
                    >
                      {variants.map((variant, index) => (
                        <option key={index} value={index}>
                          {variantLabel(variant)}
                        </option>
                      ))}
                    </select>
                  </label>

                  {chosen && (
                    <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-dashed border-[var(--border)] pt-4 text-sm">
                      <div>
                        <dt className="text-xs text-[var(--color-muted-foreground)]">Diameter</dt>
                        <dd className="spec-value font-semibold">{variantSizeLabel(chosen)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-muted-foreground)]">Coil length</dt>
                        <dd className="spec-value font-semibold">{chosen.lengthM} m</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-muted-foreground)]">Weight range</dt>
                        <dd className="spec-value font-semibold">
                          {chosen.weightKg[0]}–{chosen.weightKg[1]} kg
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[var(--color-muted-foreground)]">Size range</dt>
                        <dd className="spec-value font-semibold">{diameterRange}</dd>
                      </div>
                    </dl>
                  )}
                </div>
                <Link
                  to={specHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  View sizes and request a quote <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Labelled scene controls and captions. */}
          <div className="lg:col-start-1 lg:row-start-2">
            <div
              role="tablist"
              aria-label="Product presentation"
              className={`inline-flex rounded-md border p-1 ${dark ? 'border-white/20' : 'border-[var(--border)]'}`}
            >
              {SCENES.map((item, index) => {
                const active = scene === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(element) => {
                      tabRefs.current[index] = element;
                    }}
                    type="button"
                    role="tab"
                    id={`scene-tab-${item.id}`}
                    aria-selected={active}
                    aria-controls={`scene-panel-${item.id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => selectScene(item.id)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                    className={`min-h-9 rounded px-3 text-xs font-semibold transition-colors ${
                      active
                        ? dark
                          ? 'bg-[var(--background)] text-[var(--foreground)]'
                          : 'bg-[var(--primary)] text-white'
                        : dark
                          ? 'text-[#c9cec9] hover:text-white'
                          : 'text-[var(--color-muted-foreground)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {SCENES.map((item) => (
              <div
                key={item.id}
                role="tabpanel"
                id={`scene-panel-${item.id}`}
                aria-labelledby={`scene-tab-${item.id}`}
                hidden={scene !== item.id}
                tabIndex={0}
                className="mt-4 max-w-xl"
              >
                <p
                  className={`min-h-12 text-sm leading-relaxed ${
                    dark ? 'text-[#c9cec9]' : 'text-[var(--color-muted-foreground)]'
                  }`}
                >
                  {CAPTIONS[item.id]}
                </p>
                {item.id === 'sizes' && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/products/${featured.slug}`}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold ${
                        dark ? 'border-white/25 text-white' : 'border-[var(--border)] hover:bg-[var(--muted)]'
                      }`}
                    >
                      All {variants.length} sizes <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                    <Link
                      to={quoteHref}
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
                    >
                      Quote this configuration
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Six-family catalogue index. */}
      <section aria-labelledby="families-heading" className="border-b border-[var(--border)] py-12 md:py-16">
        <div className="site-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Six product families</p>
              <h2 id="families-heading" className="display-section mt-3">
                The catalogue at a glance
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              All {products.length} products <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-x-12 md:grid-cols-2">
            {categories.map((category, index) => {
              const items = products.filter((product) => product.category === category.id);
              const cover = items[0];
              return (
                <Link
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  className="group flex items-start gap-4 border-t border-[var(--border)] py-5 transition-colors hover:border-[var(--primary)]"
                >
                  <span className="mono-label pt-1.5 text-[var(--color-muted-foreground)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {cover && (
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded border border-[var(--border)] bg-white">
                      <img
                        src={cover.image}
                        alt=""
                        width={48}
                        height={48}
                        loading="lazy"
                        className="h-full w-full object-contain p-0.5"
                      />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-3">
                      <span className="text-lg font-medium transition-colors group-hover:text-[var(--primary)]">
                        {category.label}
                      </span>
                      <span className="spec-value text-xs text-[var(--color-muted-foreground)]">
                        {items.length}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                      {category.description}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="mt-1.5 h-4 w-4 shrink-0 text-[var(--primary)] transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our advantages, aligned with the values grid below. */}
      <section aria-labelledby="advantages-heading" className="border-b border-[var(--border)] py-12 md:py-16">
        <div className="site-container">
          <p className="eyebrow">Our advantages</p>
          <h2 id="advantages-heading" className="display-section mt-3 max-w-2xl">
            Why buyers work with us
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--color-muted-foreground)]">
            A sourcing and supply partner for distributors, agriculture and industry, with the
            catalogue kept in view at every step.
          </p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {ADVANTAGES.map((advantage, index) => (
              <div key={advantage.title} className="border-t border-[var(--border)] pt-5">
                <span className="mono-label text-[var(--accent)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{advantage.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                  {advantage.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Selected products. */}
      <section aria-labelledby="selected-heading" className="section-surface border-b border-[var(--border)] py-12 md:py-16">
        <div className="site-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">From the catalogue</p>
              <h2 id="selected-heading" className="display-section mt-3">
                Selected products
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              Browse everything <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <MotionConfig reducedMotion="user">
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.slice(0, 3).map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </MotionConfig>
        </div>
      </section>


      {/* What drives us. */}
      <section aria-labelledby="drives-heading" className="bg-[var(--foreground)] py-12 text-[var(--background)] md:py-16">
        <div className="site-container">
          <p className="eyebrow text-[#a9c9b9]">What drives us</p>
          <h2 id="drives-heading" className="display-section mt-3 max-w-2xl">
            Three things every enquiry is measured against
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {DRIVES.map((value, index) => (
              <div key={value.title} className="border-t border-white/15 pt-5">
                <span className="mono-label text-white/40">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 text-2xl font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* One consolidated promotion / export entry point. */}
      <section aria-labelledby="export-heading" className="py-12 md:py-16">
        <div className="site-container">
          <div className="tech-frame flex flex-col justify-between gap-8 rounded-lg border border-[var(--primary)] bg-[var(--primary)] p-7 text-white sm:p-10 lg:flex-row lg:items-center">
            <div>
              <p className="mono-label text-white/60">Export enquiries</p>
              <h2 id="export-heading" className="display-section mt-3">
                Sourcing for your market?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
                Tell us the destination, specification and quantity. We coordinate packing,
                documentation and shipping terms for each order.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/export"
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[var(--background)] px-5 text-sm font-semibold text-[var(--foreground)] transition-opacity hover:opacity-90"
              >
                Export details <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                to="/contact?intent=quote"
                className="inline-flex min-h-12 items-center rounded-md border border-white/30 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Request a quote
              </Link>
              <a
                href={company.catalogueHref}
                download
                className="inline-flex min-h-12 items-center gap-2 px-2 text-sm font-semibold text-white/80 hover:text-white"
              >
                <Download aria-hidden="true" className="h-4 w-4" /> PDF
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
