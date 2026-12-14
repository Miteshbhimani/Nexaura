import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  backgroundImage?: string;
  children?: ReactNode;
  className?: string;
}

/** Shared full-bleed animated header band for interior pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  backgroundImage = '/images/catalogue/com-green.webp',
  children,
  className,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden border-b border-[var(--border)] bg-[var(--foreground)] text-white',
        className
      )}
    >
      {/* Animated Ken Burns background image */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <img
          src={backgroundImage}
          alt=""
          loading="eager"
          decoding="async"
          className="animate-nexaura-ken-burns h-full w-full object-cover object-center opacity-35"
        />
      </div>

      {/* Contrast scrim + animated piping conduit flow lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#17201e]/85 via-[#17201e]/75 to-[#205645]/92"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="animate-nexaura-spray-pulse absolute -top-20 left-[10%] h-64 w-64 rounded-full bg-[#2f6b57]/25 blur-3xl" />
        <div
          className="animate-nexaura-spray-pulse absolute -bottom-20 right-[10%] h-72 w-72 rounded-full bg-[#c9a227]/15 blur-3xl"
          style={{ animationDelay: '2s' }}
        />
        <svg
          className="absolute inset-0 h-full w-full opacity-60"
          viewBox="0 0 1440 420"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-60 340 C 260 340, 420 150, 760 150 C 1100 150, 1240 80, 1500 80"
            stroke="#2f6b57"
            strokeWidth="1.25"
            strokeOpacity="0.22"
          />
          <path
            d="M-60 340 C 260 340, 420 150, 760 150 C 1100 150, 1240 80, 1500 80"
            stroke="#8fbfa9"
            strokeWidth="2"
            strokeDasharray="44 216"
            strokeLinecap="round"
            className="animate-nexaura-flow-dash"
            strokeOpacity="0.65"
          />
        </svg>
      </div>

      <div className="site-container relative py-10 text-center md:py-14">
        <span className="animate-nexaura-rise inline-flex min-h-7 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 text-xs font-semibold uppercase tracking-wider text-sky-200 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8fbfa9]" aria-hidden="true" />
          {eyebrow}
        </span>
        <h1
          className="animate-nexaura-rise mx-auto mt-4 max-w-4xl text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl"
          style={{ animationDelay: '0.05s' }}
        >
          {title}
        </h1>
        {description && (
          <p
            className="animate-nexaura-rise mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base"
            style={{ animationDelay: '0.1s' }}
          >
            {description}
          </p>
        )}
        {children && (
          <div className="animate-nexaura-rise mt-7" style={{ animationDelay: '0.15s' }}>
            {children}
          </div>
        )}
        <p className="mono-label mt-7 text-[#dcebe2]/60">
          22.3039° N · 70.8022° E · Rajkot, Gujarat
        </p>
      </div>
      <div aria-hidden="true" className="tick-rule-light absolute inset-x-0 bottom-0" />
    </section>
  );
}
