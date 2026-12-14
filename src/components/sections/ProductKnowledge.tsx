import { ExternalLink, Info } from 'lucide-react';
import { SectionHeading } from '@/components/sections/SectionHeading';
import { categories } from '@/data/catalogue';

/** General background information and openly licensed contextual photography. */
export function ProductKnowledge() {
  return (
    <section className="section-surface py-10 md:py-14" aria-labelledby="knowledge-heading">
      <div className="site-container">
        <SectionHeading
          eyebrow="Product knowledge"
          title="Understand the ranges before you enquire"
          description="General background on common uses of these product families. Catalogue sizes and tables remain the authority for any supply enquiry."
        />
        <span id="knowledge-heading" className="sr-only">General product information</span>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <figure className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
            <img
              src="/images/context/irrigation-pivot.webp"
              alt="Centre-pivot irrigation equipment working across a field"
              width={1400}
              height={933}
              loading="lazy"
              className="aspect-[3/2] w-full object-cover"
            />
            <figcaption className="px-5 py-4 text-xs text-[var(--color-muted-foreground)]">
              Contextual: irrigation equipment. Photo via Unsplash (Unsplash License).
            </figcaption>
          </figure>
          <figure className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
            <img
              src="/images/context/irrigated-field.webp"
              alt="Irrigated field with water channels between crop rows"
              width={1400}
              height={1867}
              loading="lazy"
              className="aspect-[3/2] w-full object-cover"
            />
            <figcaption className="px-5 py-4 text-xs text-[var(--color-muted-foreground)]">
              Contextual: irrigated farmland. Photo via Unsplash (Unsplash License).
            </figcaption>
          </figure>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 text-sm text-[var(--color-muted-foreground)]">
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
          <p>
            These descriptions are general reference material, not Nexaura product specifications.
            Confirm sizes, availability and any rates against the source catalogue or directly with us.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div key={category.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
              <h3 className="text-lg font-semibold">{category.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)]">{category.overview}</p>
              <a
                href={category.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                General background <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
