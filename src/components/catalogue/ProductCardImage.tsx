import { useState } from 'react';
import { Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductCardImageProps {
  src: string;
  alt: string;
  badge?: string;
  pageBadge?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}

export function ProductCardImage({
  src,
  alt,
  badge,
  pageBadge,
  className,
  imgClassName,
  eager = false,
}: ProductCardImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = !src || failedSrc === src;

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={`${alt} — image unavailable`}
        className={cn(
          'relative flex flex-col items-center justify-center gap-2 rounded-xl border border-border/80 bg-muted/60 p-5 text-center',
          className
        )}
      >
        <Package className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <span className="text-xs font-medium text-muted-foreground">
          Image unavailable
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden rounded-xl border border-[#e0dccf] bg-[linear-gradient(180deg,#efece3_0%,#f7f5ef_100%)] p-5',
        className
      )}
    >
      {/* Subtle studio highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0)_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-[linear-gradient(180deg,transparent,rgba(15,35,60,0.03))]"
      />

      {(badge || pageBadge) && (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          {badge ? (
            <span className="rounded-md border border-border/70 bg-white/90 px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase text-foreground/80 backdrop-blur-xs">
              {badge}
            </span>
          ) : (
            <span />
          )}
          {pageBadge && (
            <span className="rounded-md border border-border/60 bg-white/85 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur-xs">
              {pageBadge}
            </span>
          )}
        </div>
      )}

      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailedSrc(src)}
        className={cn(
          'relative z-0 max-h-[82%] max-w-[86%] rounded-md object-contain drop-shadow-[0_10px_18px_rgba(11,37,69,0.08)] transition-transform duration-500 ease-out group-hover:scale-105',
          imgClassName
        )}
      />
    </div>
  );
}
