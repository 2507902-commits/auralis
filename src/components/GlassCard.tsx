import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

export function GlassCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'glass rounded-[var(--radius-card)] p-4 transition-colors',
        className
      )}
      {...props}
    />
  );
}
