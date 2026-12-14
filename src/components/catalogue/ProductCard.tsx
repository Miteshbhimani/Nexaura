import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { categoryById, formatVariant } from '@/data/catalogue';
import type { CatalogueProduct } from '@/types/catalogue';
import { ProductCardImage } from './ProductCardImage';

const COLOR_SWATCH_MAP: Record<string, string> = {
  Green: '#15803d',
  'Light Green': '#84cc16',
  Pink: '#ec4899',
  Yellow: '#eab308',
  Blue: '#2563eb',
  Orange: '#f97316',
};

export function ProductCard({
  product,
  eager = false,
}: {
  product: CatalogueProduct;
  eager?: boolean;
}) {
  const category = categoryById.get(product.category);
  const first = product.variants?.[0];
  const meta = first
    ? `${formatVariant(first)} onwards`
    : category?.label ?? 'Available on enquiry';

  return (
    <article className="tech-frame tech-frame-sm group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[0_2px_10px_rgba(11,37,69,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-[0_16px_32px_-12px_rgba(11,37,69,0.14)]">
      <div>
        <Link
          to={`/products/${product.slug}`}
          className="block rounded-xl focus-visible:outline-offset-2"
        >
          <ProductCardImage
            src={product.image}
            alt={product.name}
            badge={category?.shortLabel ?? product.category}
            eager={eager}
            className="aspect-[4/3] w-full pt-9"
          />
        </Link>

        <div className="mt-4 px-1">
          <h3 className="text-lg font-semibold tracking-tight text-[var(--color-foreground)] transition-colors group-hover:text-[var(--accent)]">
            <Link to={`/products/${product.slug}`}>{product.name}</Link>
          </h3>
          <div
            aria-hidden="true"
            className="mt-2 h-0.5 w-7 rounded-full bg-[var(--accent)]/60 transition-all duration-300 group-hover:w-14 group-hover:bg-[var(--accent)]"
          />
          <p className="mt-2.5 text-sm font-medium text-[var(--color-muted-foreground)]">
            {meta}
          </p>

          {product.colors && product.colors.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {product.colors.map((color) => (
                <span
                  key={color}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--background)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-muted-foreground)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full border border-black/15"
                    style={{ backgroundColor: COLOR_SWATCH_MAP[color] ?? '#94a3b8' }}
                  />
                  {color}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-[var(--border)] px-1 pt-4">
        <span className="text-xs font-medium text-[var(--color-muted-foreground)]">
          {product.variants?.length
            ? `${product.variants.length} listed sizes`
            : 'Enquiry only'}
        </span>
        <Link
          to={`/products/${product.slug}`}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-transparent px-2.5 text-sm font-semibold text-[var(--accent)] transition-colors hover:border-[var(--accent)]/30 hover:bg-[var(--accent)]/8"
        >
          View product
          <ArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      </div>
    </article>
  );
}
