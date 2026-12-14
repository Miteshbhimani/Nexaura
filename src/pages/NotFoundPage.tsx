import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, SearchX } from 'lucide-react';
import { company } from '@/data/catalogue';

/** Not-found page. Metadata for this route is noindex. */
export function NotFoundPage() {
  return (
    <section className="sky-hero border-b border-[var(--border)]">
      <div className="site-container py-16 text-center md:py-20">
        <p className="eyebrow justify-center">Error 404</p>
        <SearchX aria-hidden="true" className="mx-auto mt-6 h-12 w-12 text-[var(--primary)]" />
        <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm text-[var(--color-muted-foreground)] sm:text-base">
          The page you asked for does not exist, or a product reference in the link is incorrect.
          You can browse the catalogue or go back to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/products"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[var(--primary)] px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Browse products <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-6 text-sm font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--muted)]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back to homepage
          </Link>
        </div>
        <p className="mt-8 text-sm text-[var(--color-muted-foreground)]">
          Need help finding a product?{' '}
          <a href={company.emailHref} className="font-semibold text-[var(--primary)] underline">
            Email us
          </a>{' '}
          or call {company.phones[0].label}.
        </p>
      </div>
    </section>
  );
}
