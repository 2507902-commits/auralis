import { cn } from '@/lib/utils';

/**
 * Brand mark: a concentric "groove ring" motif (echoing vinyl grooves /
 * sound rings) paired with the Fraunces display wordmark. Original,
 * no third-party trademarks or icon assets used.
 */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="13" stroke="var(--color-accent)" strokeWidth="1.4" />
        <circle cx="14" cy="14" r="8.5" stroke="var(--color-accent)" strokeWidth="1.4" opacity="0.6" />
        <circle cx="14" cy="14" r="4" fill="var(--color-accent-2)" />
      </svg>
      {!compact && (
        <span className="font-[var(--font-display)] text-lg font-semibold tracking-tight text-[var(--color-text)]">
          Auralis
        </span>
      )}
    </div>
  );
}
