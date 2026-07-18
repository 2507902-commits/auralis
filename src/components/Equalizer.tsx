'use client';

import { cn } from '@/lib/utils';

interface EqualizerProps {
  active?: boolean;
  className?: string;
  barClassName?: string;
}

/**
 * Signature motion element for Auralis: a small animated waveform
 * used anywhere a track is actively playing (track rows, mini player,
 * loading states).
 */
export function Equalizer({ active = true, className, barClassName }: EqualizerProps) {
  const bars = [0, 1, 2, 3];
  return (
    <div className={cn('flex items-end gap-[3px] h-4', className)}>
      {bars.map((i) => (
        <span
          key={i}
          className={cn(
            'w-[3px] rounded-full bg-[var(--color-accent)]',
            active ? 'animate-eq' : 'h-1 opacity-40',
            barClassName
          )}
          style={
            active
              ? { animationDelay: `${i * 0.15}s`, animationDuration: `${0.8 + i * 0.1}s` }
              : undefined
          }
        />
      ))}
      <style jsx>{`
        @keyframes eq {
          0%, 100% { height: 4px; }
          50% { height: 16px; }
        }
        :global(.animate-eq) {
          animation-name: eq;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
      `}</style>
    </div>
  );
}
