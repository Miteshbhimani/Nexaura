import { useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : index)}
                aria-expanded={expanded}
                aria-controls={`faq-panel-${index}`}
                id={`faq-trigger-${index}`}
                className="flex min-h-16 w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold sm:text-base"
              >
                {item.question}
                <Plus
                  aria-hidden="true"
                  className={cn('h-5 w-5 shrink-0 text-[var(--primary)] transition-transform', expanded && 'rotate-45')}
                />
              </button>
            </h3>
            {expanded && (
              <div
                id={`faq-panel-${index}`}
                role="region"
                aria-labelledby={`faq-trigger-${index}`}
                className="px-5 pb-5 text-sm leading-relaxed text-[var(--color-muted-foreground)]"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
