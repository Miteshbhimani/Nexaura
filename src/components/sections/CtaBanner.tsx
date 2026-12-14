import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function CtaBanner() {
  return (
    <section className="site-container py-10 md:py-14" aria-labelledby="cta-heading">
      <div className="tech-frame animate-nexaura-rise relative isolate overflow-hidden rounded-2xl border border-[var(--primary)] bg-[var(--primary)] px-6 py-10 text-center text-white shadow-xl shadow-black/10 sm:px-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
          <img
            src="/images/catalogue/hdpe-pipe.webp"
            alt=""
            loading="lazy"
            decoding="async"
            className="animate-nexaura-ken-burns h-full w-full object-cover object-center opacity-25"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[#17201e]/85 via-[#17201e]/75 to-[#205645]/85"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <svg
            className="absolute inset-0 h-full w-full opacity-55"
            viewBox="0 0 1200 400"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M-40 310 C 260 310, 420 120, 740 120 C 980 120, 1100 70, 1240 70"
              stroke="#a9c9b9"
              strokeWidth="1.8"
              strokeDasharray="36 224"
              strokeLinecap="round"
              className="animate-nexaura-flow-dash"
              strokeOpacity="0.6"
            />
          </svg>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#cfe3d8]">
          Ready to enquire?
        </p>
        <h2
          id="cta-heading"
          className="mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl"
        >
          Tell us the product and size you need
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm text-slate-200 sm:text-base">
          We will coordinate the options and follow up with you directly.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3.5">
          <Link
            to="/products"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[var(--background)] px-6 text-sm font-semibold text-[var(--foreground)] shadow-lg shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:opacity-90"
          >
            Browse products <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            to="/contact?intent=quote"
            className="inline-flex min-h-12 items-center rounded-lg border border-white/25 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
          >
            Request a quote
          </Link>
        </div>
      </div>
    </section>
  );
}
