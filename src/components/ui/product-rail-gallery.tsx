'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Package, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type GarmentKind = 'tee' | 'knit' | 'hoodie' | 'shirt' | 'jacket' | 'coat';

export interface RailGarment {
  /** Stable identity. Used for focus restoration and keys. */
  id: string;
  name: string;
  description?: string;
  kind?: GarmentKind;
  color?: string;
  trim?: string;
  image?: string;
  backImage?: string;
  sideImage?: string;
  tag?: string;
  details?: string[];
  /** "product" removes hanger/hook/silhouette and uses an industrial shelf track. */
  variant?: 'garment' | 'product';
  category?: string;
  sourcePage?: number;
  detailHref?: string;
  quoteHref?: string;
}

export interface ClothingRailHeroLabels {
  front: string;
  back: string;
  close: string;
  show: string;
}

export interface ClothingRailHeroProps extends React.ComponentProps<'section'> {
  items: RailGarment[];
  eyebrow?: string;
  heading?: string;
  caption?: string;
  action?: React.ReactNode;
  autoplay?: boolean;
  interval?: number;
  hanger?: 'wood' | 'matte' | 'none';
  presentation?: 'garment' | 'product';
  labels?: ClothingRailHeroLabels;
  onOpenChange?: (index: number | null) => void;
  onNavigate?: (href: string) => void;
}

const DEFAULT_LABELS: ClothingRailHeroLabels = {
  front: 'View details',
  back: 'Back',
  close: 'Close details',
  show: 'Show details',
};

const GARMENT_W = 200;
const GARMENT_H = 310;
const PRODUCT_W = 240;
const PRODUCT_H = 250;
const CAROUSEL_BREAKPOINT = 640;
const SWIPE_THRESHOLD = 56;
const SWIPE_VELOCITY = 0.45;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function animateElement(
  element: HTMLElement | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
): Animation | null {
  if (!element || prefersReducedMotion() || typeof element.animate !== 'function') return null;
  try {
    return element.animate(keyframes, { fill: 'both', ...options });
  } catch {
    return null;
  }
}

/** Simplified built-in garment illustration for the development demo. */
function GarmentArt({ kind, color, trim }: { kind: GarmentKind; color: string; trim: string }) {
  const long = kind === 'hoodie' || kind === 'coat' || kind === 'jacket';
  const hood = kind === 'hoodie';
  return (
    <svg
      viewBox={`0 0 ${GARMENT_W} ${GARMENT_H}`}
      className="h-full w-full"
      role="presentation"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`fabric-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.92" />
          <stop offset="100%" stopColor={color} stopOpacity="0.72" />
        </linearGradient>
      </defs>
      {hood && <path d="M70 46 Q100 4 130 46 Q100 60 70 46 Z" fill={trim} />}
      <path
        d={`M78 40 C90 50 110 50 122 40 L158 50 C166 56 168 66 166 80 L160 232 C126 240 74 240 40 232 L34 80 C32 66 34 56 42 50 Z`}
        fill={`url(#fabric-${kind})`}
        stroke={trim}
        strokeWidth="1.5"
      />
      <path d="M42 50 L18 118 L36 126 L46 84 Z" fill={color} stroke={trim} strokeWidth="1.5" />
      <path d="M158 50 L182 118 L164 126 L154 84 Z" fill={color} stroke={trim} strokeWidth="1.5" />
      {long ? (
        <path d="M40 232 L160 232 L160 252 L40 252 Z" fill={trim} opacity="0.5" />
      ) : null}
      <path d="M78 40 C88 56 112 56 122 40" fill="none" stroke={trim} strokeWidth="3" />
      <path d="M100 60 L100 226" stroke={trim} strokeOpacity="0.25" strokeWidth="1" />
      {kind === 'coat' || kind === 'jacket' ? (
        <path d="M100 58 L100 232" stroke={trim} strokeWidth="2" />
      ) : null}
    </svg>
  );
}

interface RailPhotoProps {
  item: RailGarment;
  back?: boolean;
  className?: string;
}

function RailPhoto({ item, back = false, className }: RailPhotoProps) {
  const [failed, setFailed] = React.useState(false);

  const src = back ? item.backImage : item.image;
  const isProduct = item.variant === 'product';
  const label = item.name;

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg bg-[#eef1f2] px-3 text-center',
          className,
        )}
        role="img"
        aria-label={`${label} image unavailable`}
      >
        <Package aria-hidden="true" className="h-7 w-7 text-[var(--color-muted-foreground)]" />
        <span className="text-xs font-medium text-[var(--color-muted-foreground)]">
          Image unavailable
        </span>
        <span className="text-xs text-[var(--color-foreground)]">{label}</span>
      </div>
    );
  }

  return (
    <span className="relative flex h-full w-full items-center justify-center bg-[linear-gradient(180deg,#efece3_0%,#f7f5ef_100%)] p-4">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0)_62%)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-[linear-gradient(180deg,transparent,rgba(15,35,60,0.03))]"
      />
      <img
        src={src}
        alt={label}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cn(
          'relative z-0 select-none object-contain transition-transform duration-500 ease-out group-hover:scale-105',
          isProduct
            ? 'max-h-[82%] max-w-[84%] rounded-md drop-shadow-[0_10px_18px_rgba(11,37,69,0.09)]'
            : 'h-full w-full p-1',
          className,
        )}
      />
    </span>
  );
}

interface DetailProps {
  item: RailGarment;
  index: number;
  labels: ClothingRailHeroLabels;
  isProduct: boolean;
  onClose: () => void;
  onNavigate?: (href: string) => void;
}

function Detail({ item, index, labels, isProduct, onClose, onNavigate }: DetailProps) {
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const closeRef = React.useRef<HTMLButtonElement | null>(null);
  const [showBack, setShowBack] = React.useState(false);
  const hasMultiAngle = Boolean(item.backImage);

  React.useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null || element === document.activeElement);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  React.useEffect(() => {
    const animation = animateElement(
      dialogRef.current,
      [
        { opacity: 0, transform: 'translateY(12px) scale(0.985)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      { duration: 240, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    );
    return () => animation?.cancel();
  }, [index]);

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(href);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0b1c2e]/60 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`rail-detail-title-${item.id}`}
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-2xl sm:rounded-2xl sm:p-7"
        style={{ color: 'var(--color-foreground)' }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={labels.close}
          className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--color-foreground)] transition-colors hover:bg-[var(--muted)]"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>

        <div className="grid gap-6 pt-8 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:pt-0">
          <div>
            <div
              className={cn(
                'photo-tile mx-auto w-full',
                isProduct ? 'aspect-[4/3]' : 'aspect-[200/310] max-w-[280px]',
              )}
            >
              <RailPhoto key={item.id} item={item} back={showBack} className="p-4" />
            </div>
            {hasMultiAngle && (
              <div className="mt-3 flex justify-center gap-2" role="group" aria-label="Photo angle">
                <button
                  type="button"
                  onClick={() => setShowBack(false)}
                  aria-pressed={!showBack}
                  className="min-h-11 rounded-md border border-[var(--border)] px-4 text-sm font-medium aria-pressed:bg-[var(--muted)]"
                >
                  {labels.front}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBack(true)}
                  aria-pressed={showBack}
                  className="min-h-11 rounded-md border border-[var(--border)] px-4 text-sm font-medium aria-pressed:bg-[var(--muted)]"
                >
                  {labels.back}
                </button>
              </div>
            )}
          </div>

          <div className="min-w-0">
            {item.category && <p className="eyebrow">{item.category}</p>}
            <h2 id={`rail-detail-title-${item.id}`} className="mt-2 text-2xl font-semibold tracking-tight">
              {item.name}
            </h2>
            <div aria-hidden="true" className="mt-2.5 h-0.5 w-10 rounded-full bg-[var(--accent)]" />
            {item.description && (
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                {item.description}
              </p>
            )}
            {item.details && item.details.length > 0 && (
              <dl className="mt-5 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--muted)]/40 px-4">
                {item.details.map((detail) => {
                  const separator = detail.indexOf(':');
                  const term = separator > -1 ? detail.slice(0, separator) : 'Specification';
                  const value = separator > -1 ? detail.slice(separator + 1).trim() : detail;
                  return (
                    <div key={detail} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
                      <dt className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted-foreground)]">{term}</dt>
                      <dd className="text-sm font-semibold text-[var(--color-foreground)]">{value}</dd>
                    </div>
                  );
                })}
              </dl>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {item.detailHref && (
                <a
                  href={item.detailHref}
                  onClick={(event) => handleLink(event, item.detailHref!)}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  View full details
                </a>
              )}
              {item.quoteHref && (
                <a
                  href={item.quoteHref}
                  onClick={(event) => handleLink(event, item.quoteHref!)}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-5 text-sm font-semibold text-[var(--color-foreground)] transition-colors hover:bg-[var(--muted)]"
                >
                  Request a quote
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ClothingRailHero({
  items,
  eyebrow,
  heading,
  caption,
  action,
  autoplay = false,
  interval = 3200,
  hanger = 'matte',
  presentation = 'garment',
  labels = DEFAULT_LABELS,
  onOpenChange,
  onNavigate,
  className,
  ...sectionProps
}: ClothingRailHeroProps) {
  const isProduct = presentation === 'product';
  const itemWidth = isProduct ? PRODUCT_W : GARMENT_W;
  const itemHeight = isProduct ? PRODUCT_H : GARMENT_H;

  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const slideRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const onOpenChangeRef = React.useRef(onOpenChange);
  const itemsRef = React.useRef(items);
  const reducedMotionRef = React.useRef(prefersReducedMotion());
  const pointerRef = React.useRef({
    active: false,
    id: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    startTime: 0,
    horizontal: false,
  });
  const dragAnimationRef = React.useRef<Animation | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const timerRef = React.useRef<number | null>(null);
  const didSwipeRef = React.useRef(false);

  const count = items.length;
  const [width, setWidth] = React.useState(0);
  const [rawActive, setActive] = React.useState<number | null>(null);
  const [rawFocusIndex, setFocusIndex] = React.useState(0);
  const [rawOpenIndex, setOpenIndex] = React.useState<number | null>(null);
  const [interacted, setInteracted] = React.useState(false);

  /* Derive safe indices so item changes never leave selection out of range. */
  const active = rawActive !== null && count > 0 ? Math.min(rawActive, count - 1) : null;
  const focusIndex = count > 0 ? Math.min(rawFocusIndex, count - 1) : 0;
  const openIndex = rawOpenIndex !== null && count > 0 ? Math.min(rawOpenIndex, count - 1) : null;

  const isCarousel = width > 0 && width < CAROUSEL_BREAKPOINT;
  const visible = isCarousel ? 1 : Math.max(2, Math.min(4, Math.floor(width / (itemWidth + 26)) || 2));

  /* Keep refs current without performing side effects in state updaters. */
  React.useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
    itemsRef.current = items;
  }, [onOpenChange, items]);

  React.useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      reducedMotionRef.current = query.matches;
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  /* Measurements. */
  React.useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width ?? 0;
      setWidth(next);
    });
    observer.observe(node);
    setWidth(node.clientWidth);
    return () => observer.disconnect();
  }, []);

  const notifyOpenChange = React.useCallback((index: number | null) => {
    onOpenChangeRef.current?.(index);
  }, []);

  const closeDetail = React.useCallback(() => {
    setOpenIndex(null);
    notifyOpenChange(null);
    const node = triggerRef.current;
    if (node) {
      window.setTimeout(() => node.focus(), 0);
    }
  }, [notifyOpenChange]);

  const moveTo = React.useCallback(
    (next: number) => {
      if (count === 0) return;
      const clamped = ((next % count) + count) % count;
      setActive(clamped);
      setFocusIndex(clamped);
      const track = trackRef.current;
      if (track && !isCarousel) {
        const slide = slideRefs.current[clamped];
        if (slide) {
          const offset = slide.offsetLeft - track.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
          track.scrollTo({
            left: Math.max(0, offset),
            behavior: reducedMotionRef.current ? 'auto' : 'smooth',
          });
        }
      }
    },
    [count, isCarousel],
  );

  const handleLift = React.useCallback(
    (index: number) => {
      setActive(index);
      setFocusIndex(index);
    },
    [],
  );

  const openDetail = React.useCallback(
    (index: number, trigger: HTMLButtonElement | null) => {
      if (index < 0 || index >= itemsRef.current.length) return;
      triggerRef.current = trigger;
      setInteracted(true);
      handleLift(index);
      setOpenIndex(index);
      notifyOpenChange(index);
    },
    [handleLift, notifyOpenChange],
  );

  /* Autoplay is intentionally disabled for reduced motion and for product rail usage. */
  React.useEffect(() => {
    if (!autoplay || interacted || openIndex !== null || count < 2 || reducedMotionRef.current) return;
    timerRef.current = window.setTimeout(() => {
      const current = active ?? 0;
      moveTo(current + 1);
    }, Math.max(800, interval));
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [autoplay, interacted, openIndex, count, active, interval, moveTo]);

  /* Entry animation on lift: stable callback identity prevents re-entry on unrelated changes. */
  React.useEffect(() => {
    if (active === null || openIndex !== null || reducedMotionRef.current) return;
    const node = slideRefs.current[active];
    if (!node) return;
    const animation = animateElement(
      node,
      [
        { transform: 'translateY(10px)', opacity: 0.75 },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { duration: 260, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    );
    return () => animation?.cancel();
  }, [active, openIndex]);

  /* Cleanup on unmount. */
  React.useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      dragAnimationRef.current?.cancel();
      pointerRef.current.active = false;
    },
    [],
  );

  const settleDrag = React.useCallback((offset: number) => {
    const track = trackRef.current;
    if (!track) return;
    dragAnimationRef.current?.cancel();
    if (Math.abs(offset) < 0.5 || reducedMotionRef.current) {
      track.style.transform = '';
      return;
    }
    const animation = animateElement(
      track,
      [{ transform: `translateX(${offset}px)` }, { transform: 'translateX(0)' }],
      { duration: 220, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
    );
    if (animation) {
      dragAnimationRef.current = animation;
      animation.finished.then(() => {
        track.style.transform = '';
        dragAnimationRef.current = null;
      }).catch(() => {
        /* Cancelled animations are already reset by cancel(). */
      });
    } else {
      track.style.transform = '';
    }
  }, []);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isCarousel || count < 2 || (event.pointerType === 'mouse' && event.button !== 0)) return;
    didSwipeRef.current = false;
    const pointer = pointerRef.current;
    pointer.active = true;
    pointer.id = event.pointerId;
    pointer.startX = event.clientX;
    pointer.startY = event.clientY;
    pointer.lastX = event.clientX;
    pointer.startTime = performance.now();
    pointer.horizontal = false;
    dragAnimationRef.current?.cancel();
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      /* Synthetic or cancelled pointers have no capture target; swipe still works. */
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    if (!pointer.active || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.startX;
    const dy = event.clientY - pointer.startY;
    if (!pointer.horizontal) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        pointer.active = false;
        return;
      }
      pointer.horizontal = true;
      didSwipeRef.current = true;
      setInteracted(true);
    }
    pointer.lastX = event.clientX;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const target = trackRef.current;
    if (!target) return;
    rafRef.current = requestAnimationFrame(() => {
      const resistance = Math.min(1, Math.abs(dx) / (width || 1));
      target.style.transform = `translateX(${dx * (1 - resistance * 0.35)}px)`;
      rafRef.current = null;
    });
  };

  const finishPointer = (event: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const pointer = pointerRef.current;
    if (!pointer.active || pointer.id !== event.pointerId) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pointer.active = false;
    const dx = pointer.lastX - pointer.startX;
    const elapsed = Math.max(1, performance.now() - pointer.startTime);
    const velocity = Math.abs(dx) / elapsed;
    const crossed = Math.abs(dx) >= SWIPE_THRESHOLD || velocity >= SWIPE_VELOCITY;

    if (!cancelled && pointer.horizontal && crossed) {
      const current = active ?? 0;
      moveTo(current + (dx < 0 ? 1 : -1));
      settleDrag(0);
    } else {
      /* Always settle, including cancelled swipes and swipes that keep the same item. */
      settleDrag(dx);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (openIndex !== null) return;
    const current = focusIndex;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      moveTo(current + 1);
      slideRefs.current[(current + 1) % count]?.focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      moveTo(current - 1);
      slideRefs.current[((current - 1) % count + count) % count]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      moveTo(0);
      slideRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      moveTo(count - 1);
      slideRefs.current[count - 1]?.focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDetail(current, slideRefs.current[current] ?? null);
    }
  };

  const currentItem = openIndex !== null ? items[openIndex] : null;

  return (
    <section
      {...sectionProps}
      ref={stageRef as React.Ref<HTMLElement>}
      className={cn('relative', className)}
      data-presentation={presentation}
      data-visible={visible}
    >
      {(eyebrow || heading) && (
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {heading && <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{heading}</h2>}
          </div>
          {count > 1 && (
            <div className="flex items-center gap-2" role="group" aria-label="Rail controls">
              <button
                type="button"
                onClick={() => moveTo((active ?? 0) - 1)}
                aria-label="Previous product"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] transition-colors hover:bg-[var(--muted)]"
              >
                <ArrowLeft aria-hidden="true" className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => moveTo((active ?? 0) + 1)}
                aria-label="Next product"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] transition-colors hover:bg-[var(--muted)]"
              >
                <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          )}
        </header>
      )}

      {count === 0 ? (
        <p className="rounded-lg border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--color-muted-foreground)]">
          No items to display.
        </p>
      ) : (
        <div
          onKeyDown={onKeyDown}
          className={cn(
            'relative rounded-2xl',
            isProduct
              ? 'overflow-x-clip border-b-2 border-[var(--shelf,#e9edef)] pb-4'
              : 'overflow-hidden border-t-[6px] border-[var(--shelf,#e9edef)] pt-2',
          )}
        >
          <div
            ref={trackRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(event) => finishPointer(event, false)}
            onPointerCancel={(event) => finishPointer(event, true)}
            className={cn(
              'touch-pan-y will-change-transform',
              isCarousel
                ? 'flex items-end justify-center gap-4'
                : isProduct && count <= 5
                  ? 'grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5 lg:gap-6'
                  : 'no-scrollbar flex items-end gap-5 overflow-x-auto px-1 pb-2',
            )}
          >
            {items.map((item, index) => {
              const lifted = active === index && openIndex === null;
              const isGrid = !isCarousel && isProduct && count <= 5;
              if (isCarousel && index !== (active ?? 0)) {
                return null;
              }
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    slideRefs.current[index] = node;
                  }}
                  type="button"
                  tabIndex={index === focusIndex ? 0 : -1}
                  aria-label={`${labels.show}: ${item.name}`}
                  aria-current={lifted ? 'true' : undefined}
                  onFocus={() => setFocusIndex(index)}
                  onPointerEnter={() => handleLift(index)}
                  onClick={() => {
                    if (didSwipeRef.current) {
                      didSwipeRef.current = false;
                      return;
                    }
                    openDetail(index, slideRefs.current[index] ?? null);
                  }}
                  className={cn(
                    'group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-[var(--card)] text-left transition-all duration-300',
                    isCarousel
                      ? 'w-[min(82vw,320px)] shrink-0'
                      : isGrid
                        ? 'h-full w-full'
                        : 'w-[var(--rail-item-w)] shrink-0',
                    lifted
                      ? '-translate-y-1.5 border-[var(--accent)] shadow-[0_16px_32px_-12px_rgba(11,37,69,0.16)]'
                      : 'border-[var(--border)] shadow-[0_2px_10px_rgba(11,37,69,0.04)] hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-[0_14px_28px_-12px_rgba(11,37,69,0.12)]',
                  )}
                  style={
                    isGrid
                      ? undefined
                      : ({
                          '--rail-item-w': `${itemWidth}px`,
                          minHeight: `${itemHeight}px`,
                        } as React.CSSProperties)
                  }
                >
                  <span
                    className={cn(
                      'relative w-full overflow-hidden border-b border-[var(--border)]/70',
                      isProduct ? 'aspect-square' : 'aspect-[200/260]',
                    )}
                  >
                    {item.variant === 'product' || isProduct ? (
                      <RailPhoto key={item.id} item={{ ...item, variant: 'product' }} />
                    ) : (
                      <span className="relative flex h-full w-full flex-col items-center justify-end">
                        {hanger !== 'none' && (
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 200 70"
                            className="absolute left-1/2 top-0 h-12 w-24 -translate-x-1/2"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4"
                          >
                            <path d="M100 4 V26 M100 26 L24 56 M100 26 L176 56" />
                            <circle cx="100" cy="4" r="5" />
                          </svg>
                        )}
                        <span className="mb-1 h-[86%] w-[74%]">
                          {item.image ? (
                            <RailPhoto key={item.id} item={item} />
                          ) : (
                            <GarmentArt
                              kind={item.kind ?? 'tee'}
                              color={item.color ?? '#3d6479'}
                              trim={item.trim ?? '#264b60'}
                            />
                          )}
                        </span>
                      </span>
                    )}
                    {isProduct && item.category && (
                      <span className="pointer-events-none absolute left-3 top-3 rounded-md border border-[var(--border)]/80 bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-foreground)]/80 backdrop-blur-xs">
                        {item.category}
                      </span>
                    )}
                  </span>
                  <span className="flex w-full flex-1 flex-col justify-between gap-2.5 p-5">
                    <span>
                      {!isProduct && item.category && (
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted-foreground)]">
                          {item.category}
                        </span>
                      )}
                      <span className="block text-base font-semibold leading-snug tracking-tight text-[var(--color-foreground)] transition-colors group-hover:text-[var(--accent)] sm:text-lg">
                        {item.name}
                      </span>
                      {isProduct && (
                        <span
                          aria-hidden="true"
                          className="mt-2.5 block h-0.5 w-8 rounded-full bg-[var(--accent)]/60 transition-all duration-300 group-hover:w-16 group-hover:bg-[var(--accent)]"
                        />
                      )}
                      {item.tag && (
                        <span className="mt-2.5 block text-sm font-medium text-[var(--color-muted-foreground)]">
                          {item.tag}
                        </span>
                      )}
                    </span>
                    {isProduct && (
                      <span className="mt-3 flex items-center justify-between border-t border-[var(--border)]/60 pt-3 text-xs font-semibold text-[var(--accent)] sm:text-sm">
                        <span>Inspect specs</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        />
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isCarousel && count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2" aria-label="Slide pagination">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => moveTo(i)}
              aria-label={`Show ${item.name}`}
              aria-current={(active ?? 0) === i ? 'true' : undefined}
              className={`h-2 rounded-full transition-all duration-200 ${
                (active ?? 0) === i ? 'w-7 bg-[var(--primary)]' : 'w-2 bg-[var(--border)] hover:bg-[var(--muted-foreground)]'
              }`}
            />
          ))}
          <span className="ml-2 text-xs font-medium text-[var(--color-muted-foreground)] tabular-nums">
            {(active ?? 0) + 1} / {count}
          </span>
        </div>
      )}

      {(caption || action) && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          {caption && (
            <p className="max-w-xl text-sm text-[var(--color-muted-foreground)]" aria-live="polite">
              {caption}
            </p>
          )}
          {action}
        </div>
      )}

      {currentItem && (
        <Detail
          item={currentItem}
          index={openIndex!}
          labels={labels}
          isProduct={isProduct || currentItem.variant === 'product'}
          onClose={closeDetail}
          onNavigate={onNavigate}
        />
      )}
    </section>
  );
}

export interface ProductRailItem extends Omit<RailGarment, 'variant' | 'kind' | 'color' | 'trim'> {
  variant?: 'product';
}

export interface ProductRailGalleryProps
  extends Omit<ClothingRailHeroProps, 'items' | 'presentation' | 'hanger' | 'onOpenChange'> {
  items: ProductRailItem[];
  itemsLabel?: string;
}

/** Product-oriented wrapper: no clothing art, hanger or suspension cord. */
export function ProductRailGallery({ items, ...props }: ProductRailGalleryProps) {
  const mapped = React.useMemo<RailGarment[]>(
    () => items.map((item) => ({ ...item, variant: 'product' })),
    [items],
  );
  return (
    <ClothingRailHero
      {...props}
      items={mapped}
      presentation="product"
      hanger="none"
      autoplay={false}
    />
  );
}

export default ClothingRailHero;
