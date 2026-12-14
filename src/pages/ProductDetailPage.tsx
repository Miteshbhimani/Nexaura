import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Download, ExternalLink, FileText, Info, Layers3, Ruler } from 'lucide-react';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProductCard } from '@/components/catalogue/ProductCard';
import { ProductCardImage } from '@/components/catalogue/ProductCardImage';
import { CtaBanner } from '@/components/sections/CtaBanner';
import { SectionHeading } from '@/components/sections/SectionHeading';
import { Select } from '@/components/ui/select';
import {
  categoryById,
  company,
  formatVariant,
  getProduct,
  getProductTechnicalProfile,
  relatedProducts,
  variantLabel,
  variantSizeLabel,
} from '@/data/catalogue';
import type { SuctionVariant } from '@/types/catalogue';
import { useHydrated } from '@/lib/use-hydrated';

/**
 * Resolves a size from the URL. Exact full labels win; a size-only legacy value
 * is only applied when it identifies exactly one variant, so an ambiguous
 * "150 mm" never silently claims a particular coil length.
 */
function findVariantIndex(variants: SuctionVariant[], size: string): number {
  const exact = variants.findIndex((variant) => variantLabel(variant) === size);
  if (exact >= 0) return exact;

  const bySize = variants
    .map((variant, index) => (variantSizeLabel(variant) === size ? index : -1))
    .filter((index) => index >= 0);
  if (bySize.length === 1) return bySize[0];

  const byMillimetres = variants
    .map((variant, index) => (variant.sizeMm != null && String(variant.sizeMm) === size ? index : -1))
    .filter((index) => index >= 0);
  return byMillimetres.length === 1 ? byMillimetres[0] : -1;
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProduct(slug);
  const [searchParams] = useSearchParams();
  const hydrated = useHydrated();
  const [manualSelection, setManualSelection] = useState<number | null>(null);

  // Applied after hydration so the prerendered HTML and the first client render agree.
  const requestedSize = hydrated ? searchParams.get('size') : null;
  const variants = product?.variants;
  const requestedIndex = requestedSize && variants
    ? findVariantIndex(variants, requestedSize)
    : -1;
  const selected = Math.min(
    manualSelection ?? (requestedIndex >= 0 ? requestedIndex : 0),
    Math.max(0, (variants?.length ?? 1) - 1),
  );

  if (!product) {
    return <NotFoundPage />;
  }

  const category = categoryById.get(product.category);
  const techProfile = getProductTechnicalProfile(product);
  const chosen = variants?.[selected];
  const enquiryParams = new URLSearchParams({ intent: 'quote', product: product.slug });
  if (chosen) enquiryParams.set('size', variantLabel(chosen));
  const enquiryHref = `/contact?${enquiryParams.toString()}`;

  return (
    <>
      <section className="sky-hero border-b border-[var(--border)]">
        <div className="site-container py-10 text-center md:py-14">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-[var(--color-muted-foreground)]">
            <Link to="/products" className="inline-flex items-center gap-1 hover:text-[var(--primary)]">
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Products
            </Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span>{product.name}</span>
          </nav>
          <p className="eyebrow">{category?.label ?? product.category}</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl lg:text-5xl">{product.name}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-[var(--color-muted-foreground)] sm:text-base">
            Select a size or configuration to add it to your enquiry.
          </p>
        </div>
      </section>

      <section className="section-surface py-8 md:py-12" aria-label="Product details">
        <div className="site-container grid gap-8 md:pr-28 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:gap-12 2xl:pr-8">
          <div className="min-w-0 space-y-3 lg:sticky lg:top-24">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm">
              <ProductCardImage src={product.image} alt={product.name} eager className="aspect-[4/3] border-0" />
              <p className="mt-3 px-1 text-xs text-[var(--color-muted-foreground)]">
                Product photograph from the Nexaura Polyplast catalogue.
              </p>
            </div>
            {product.slug === 'hdpe-pipe' && (
              <div className="grid grid-cols-3 gap-3">
                {[
                  { src: '/images/catalogue/hdpe-pipe.webp', alt: 'HDPE pipe coils and straight lengths' },
                  { src: '/images/catalogue/hdpe-straight-pipes.webp', alt: 'HDPE straight pipes' },
                  { src: '/images/catalogue/hdpe-pipe-ends.webp', alt: 'HDPE pipe wall ends' },
                ].map((thumb) => (
                  <div key={thumb.src} className="overflow-hidden rounded-lg border border-[var(--border)] bg-white p-1.5">
                    <img
                      src={thumb.src}
                      alt={thumb.alt}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="tech-frame min-w-0 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm sm:p-8">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Layers3 aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
              Product details
            </div>

            {variants && variants.length > 0 ? (
              <div className="mt-6">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Select size and coil length</span>
                  <Select
                    value={selected}
                    onChange={(event) => setManualSelection(Number(event.target.value))}
                    aria-label="Select size and coil length"
                  >
                    {variants.map((variant, index) => (
                      <option key={`${variantSizeLabel(variant)}-${variant.lengthM}-${index}`} value={index}>
                        {variantLabel(variant)}
                      </option>
                    ))}
                  </Select>
                </label>

                {chosen && (
                  <p className="mt-4 text-sm text-[var(--color-muted-foreground)]">
                    Selected configuration:{' '}
                    <span className="spec-value font-semibold text-[var(--foreground)]">
                      {variantLabel(chosen)}
                    </span>
                  </p>
                )}
                <Link
                  to={enquiryHref}
                  className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Add to enquiry <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>

                <div className="mt-6 overflow-hidden rounded-xl border border-[var(--border)]">
                  <div className="flex items-center gap-2 bg-[var(--muted)] px-4 py-3 text-sm font-semibold">
                    <Ruler aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
                    Catalogue sizes and weights
                  </div>
                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full border-collapse text-sm">
                      <caption className="sr-only">
                        Catalogue size, length and weight for {product.name}
                      </caption>
                      <thead className="border-b border-[var(--border)] text-left">
                        <tr>
                          <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Size</th>
                          <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Coil length (m)</th>
                          <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Weight (kg)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {variants.map((variant, index) => (
                          <tr
                            key={`${variantSizeLabel(variant)}-${variant.lengthM}-${index}`}
                            onClick={() => setManualSelection(index)}
                            className={`cursor-pointer border-b border-[var(--border)] transition-colors last:border-0 ${
                              index === selected
                                ? 'bg-[var(--accent)]/12 font-semibold text-[var(--primary)]'
                                : 'hover:bg-[var(--muted)]/70'
                            }`}
                          >
                            <td className="px-3 py-3 font-mono font-medium sm:px-4">{variantSizeLabel(variant) || '—'}</td>
                            <td className="px-3 py-3 font-mono sm:px-4">{variant.lengthM}</td>
                            <td className="px-3 py-3 font-mono sm:px-4">
                              {variant.weightKg[0].toFixed(1)}–{variant.weightKg[1].toFixed(1)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[var(--color-muted-foreground)]">
                  Selected: {chosen ? formatVariant(chosen) : '—'}
                </p>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--muted)]/60 p-5">
                <div className="flex items-center gap-2 font-semibold">
                  <FileText aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
                  Specifications
                </div>
                <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                  Size, fitting type and box quantity details are available in the full catalogue PDF
                  and on quotation. Please include your required sizes in your enquiry.
                </p>
                {product.colors && product.colors.length > 0 && (
                  <p className="mt-3 text-sm">Colour options shown: {product.colors.join(', ')}.</p>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--border)] pt-6">
              <Link
                to={enquiryHref}
                className="inline-flex min-h-12 items-center rounded-lg bg-[var(--primary)] px-6 text-sm font-semibold text-white hover:opacity-90"
              >
                Request a quote
              </Link>
              <a
                href={company.catalogueHref}
                download
                className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[var(--border)] px-5 text-sm font-semibold hover:bg-[var(--muted)]"
              >
                <Download aria-hidden="true" className="h-4 w-4" /> Download PDF
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section-surface py-10 md:py-12" aria-labelledby="general-info-heading">
        <div className="site-container space-y-6">
          <div className="tech-frame rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-semibold">
                <Info aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
                <h2 id="general-info-heading">Technical Specifications &amp; Applications</h2>
              </div>
              {category && (
                <a
                  href={category.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Industry background <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <p className="mt-3 max-w-4xl text-sm leading-relaxed text-[var(--color-muted-foreground)]">
              {techProfile.summary}
            </p>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/50 p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  Material &amp; Construction
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-[var(--color-foreground)]">
                  {techProfile.material}
                </dd>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/50 p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  Jointing / Reinforcement
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-[var(--color-foreground)]">
                  {techProfile.reinforcementOrJoint}
                </dd>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/50 p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  Operating Profile
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-[var(--color-foreground)]">
                  {techProfile.operatingRange}
                </dd>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)]/50 p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
                  Reference Standard
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-[var(--color-foreground)]">
                  {techProfile.referenceStandard}
                </dd>
              </div>
            </dl>

            <div className="mt-6 grid gap-6 border-t border-[var(--border)] pt-6 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-[var(--color-foreground)]">
                  Typical Applications
                </h3>
                <ul className="mt-3 space-y-2">
                  {techProfile.applications.map((app) => (
                    <li
                      key={app}
                      className="flex items-start gap-2 text-sm text-[var(--color-muted-foreground)]"
                    >
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                      />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--color-foreground)]">
                  Key Product Characteristics
                </h3>
                <ul className="mt-3 space-y-2">
                  {techProfile.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-[var(--color-muted-foreground)]"
                    >
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-6 border-t border-[var(--border)] pt-4 text-xs text-[var(--color-muted-foreground)]">
              General industry specifications and application guidance are provided for buyer reference.
              Confirm exact duty class, pressure rating, and supply availability on enquiry.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14" aria-labelledby="related-heading">
        <div className="site-container">
          <SectionHeading eyebrow="Keep exploring" title="Related products" />
          <span id="related-heading" className="sr-only">Related products</span>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts(product).map((related) => (
              <ProductCard key={related.slug} product={related} />
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
