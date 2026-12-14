/** Accessible loading state shown while a route chunk is being fetched. */
export function RouteLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="site-container flex min-h-64 flex-col items-center justify-center gap-3 py-16"
    >
      <span
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]"
      />
      <span className="text-sm text-[var(--color-muted-foreground)]">Loading page…</span>
    </div>
  );
}
