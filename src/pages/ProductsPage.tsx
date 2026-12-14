import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MotionConfig, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Search, SearchX, SlidersHorizontal } from 'lucide-react';
import { ProductCard } from '@/components/catalogue/ProductCard';
import { CtaBanner } from '@/components/sections/CtaBanner';
import { PageHero } from '@/components/sections/PageHero';
import { ProductKnowledge } from '@/components/sections/ProductKnowledge';
import { Input } from '@/components/ui/input';
import { categories, categoryById, products } from '@/data/catalogue';
import { useHydrated } from '@/lib/use-hydrated';
import type { CategoryId } from '@/types/catalogue';

const PAGE_SIZE = 12;

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const hydrated = useHydrated();

  // The prerendered catalogue has no query string. Filters from the real URL
  // are applied after hydration so the first client render matches the HTML.
  const query = hydrated ? searchParams.get('q') ?? '' : '';
  const category = hydrated ? searchParams.get('category') ?? '' : '';

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = !category || product.category === category;
      const matchesQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        (categoryById.get(product.category)?.label.toLowerCase().includes(needle) ?? false);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  // Pagination resets when the filter key changes, derived during render rather
  // than with a setState effect.
  const filterKey = `${query}|${category}`;
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 });
  const page = pageState.key === filterKey ? pageState.page : 1;
  const setPage = (next: number) => setPageState({ key: filterKey, page: next });

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  // The prerendered HTML keeps every product link discoverable; pagination is a
  // progressive enhancement applied after hydration.
  const pagedResults = hydrated
    ? results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : results;

  // Typing replaces the current entry; discrete filter changes push one.
  const update = (next: { q?: string; category?: string }, replace = false) => {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    setSearchParams(params, { replace });
  };

  const clear = () => setSearchParams(new URLSearchParams());

  return (
    <MotionConfig reducedMotion="user">
    <>
      <PageHero
        eyebrow="Catalogue"
        title="Products"
        backgroundImage="/images/catalogue/pvc-braided-hose-pipe.webp"
        description="Search by product name or category, or browse the ranges below with complete specifications."
      />

      <section className="section-surface py-10 md:py-14" aria-label="Product filters and results">
        <div className="site-container">
          <div className="tech-frame rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4 text-[var(--primary)]" />
              Find a product
            </div>
            <div className="mt-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Search products</span>
                <div className="relative">
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-foreground)]" />
                  <Input
                    type="search"
                    value={query}
                    onChange={(event) => update({ q: event.target.value }, true)}
                    placeholder="e.g. suction, braided, coupler, HDPE"
                    aria-label="Search products by name or category"
                    className="pl-9"
                  />
                </div>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-5" role="group" aria-label="Quick category filters">
              <button
                type="button"
                onClick={() => update({ category: '' })}
                aria-pressed={!category}
                className={`relative min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                  !category
                    ? 'border-[var(--primary)] text-white'
                    : 'border-[var(--border)] bg-white text-[var(--color-foreground)] hover:bg-[var(--muted)]'
                }`}
              >
                {!category && (
                  <motion.span
                    layoutId="category-filter-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[var(--primary)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">All</span>
              </button>
              {categories.map((option) => {
                const active = category === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => update({ category: option.id as CategoryId })}
                    aria-pressed={active}
                    className={`relative min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[var(--primary)] text-white'
                        : 'border-[var(--border)] bg-white text-[var(--color-foreground)] hover:bg-[var(--muted)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="category-filter-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[var(--primary)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{option.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">Catalogue results</h2>
            <p className="text-sm text-[var(--color-muted-foreground)]" aria-live="polite">
              {results.length} {results.length === 1 ? 'product' : 'products'} found
            </p>
          </div>

          {results.length === 0 ? (
            <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-16 text-center">
              <SearchX aria-hidden="true" className="h-10 w-10 text-[var(--primary)]" />
              <h3 className="mt-4 text-xl font-semibold">No products match</h3>
              <p className="mt-2 max-w-sm text-sm text-[var(--color-muted-foreground)]">
                Try a different name, or clear the filters to see the complete catalogue.
              </p>
              <button
                type="button"
                onClick={clear}
                className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {pagedResults.map((product, index) => (
                  <div
                    key={product.slug}
                    className="animate-nexaura-rise"
                    style={{ animationDelay: `${Math.min(index * 0.03, 0.24)}s` }}
                  >
                    <ProductCard product={product} eager={index < 3} />
                  </div>
                ))}
              </div>

              {hydrated && pageCount > 1 && (
                <nav
                  className="mt-8 flex w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2"
                  aria-label="Catalogue pagination"
                >
                  <button
                    type="button"
                    onClick={() => setPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm font-semibold transition-colors hover:bg-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
                  >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4 sm:hidden" />
                    <span className="hidden sm:inline">Previous</span>
                    <span className="sr-only sm:hidden">Previous page</span>
                  </button>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setPage(pageNumber)}
                      aria-current={pageNumber === currentPage ? 'page' : undefined}
                      aria-label={`Page ${pageNumber}`}
                      className={`inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border px-2 text-sm font-semibold transition-colors ${
                        pageNumber === currentPage
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                          : 'border-[var(--border)] bg-[var(--card)] text-[var(--color-foreground)] hover:bg-[var(--muted)]'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
                    disabled={currentPage === pageCount}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm font-semibold transition-colors hover:bg-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <span className="sr-only sm:hidden">Next page</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 sm:hidden" />
                  </button>
                </nav>
              )}
            </>
          )}

        </div>
      </section>

      <ProductKnowledge />

      <CtaBanner />
    </>
    </MotionConfig>
  );
}
