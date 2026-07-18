'use client';

import Image from 'next/image';
import { Play, Heart, Download } from 'lucide-react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { Equalizer } from './Equalizer';
import { formatDuration, cn } from '@/lib/utils';
import type { Track } from '@/types';
import { useState } from 'react';

interface TrackRowProps {
  track: Track;
  index: number;
  queue?: Track[];
  onDownload?: (track: Track) => void;
}

export function TrackRow({ track, index, queue, onDownload }: TrackRowProps) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();
  const [liked, setLiked] = useState(false);
  const isCurrent = currentTrack()?.id === track.id;

  const handlePlay = () => (isCurrent ? togglePlay() : playTrack(track, queue));

  return (
    <div
      className={cn(
        'group grid grid-cols-[2rem_1fr_auto_auto_auto] items-center gap-4 rounded-lg px-3 py-2',
        'hover:bg-[var(--color-surface-2)] transition-colors',
        isCurrent && 'bg-[var(--color-surface-2)]'
      )}
    >
      <button
        onClick={handlePlay}
        aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="flex h-8 w-8 items-center justify-center text-[var(--color-text-muted)]"
      >
        {isCurrent && isPlaying ? (
          <Equalizer active barClassName="!h-3" />
        ) : (
          <>
            <span className="group-hover:hidden text-sm tabular-nums">{index + 1}</span>
            <Play size={16} className="hidden group-hover:block text-[var(--color-text)]" />
          </>
        )}
      </button>

      <div className="flex min-w-0 items-center gap-3">
        <Image
          src={track.coverUrl}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded object-cover"
        />
        <div className="min-w-0">
          <p className={cn('truncate text-sm font-medium', isCurrent && 'text-[var(--color-accent)]')}>
            {track.title}
          </p>
          <p className="truncate text-xs text-[var(--color-text-muted)]">{track.artist.name}</p>
        </div>
      </div>

      <button
        onClick={() => setLiked((v) => !v)}
        aria-label={liked ? 'Unlike' : 'Like'}
        aria-pressed={liked}
        className="text-[var(--color-text-muted)] hover:text-[var(--color-accent-2)]"
      >
        <Heart size={16} fill={liked ? 'var(--color-accent-2)' : 'none'} className={liked ? 'text-[var(--color-accent-2)]' : ''} />
      </button>

      <button
        onClick={() => onDownload?.(track)}
        aria-label={`Download ${track.title}`}
        className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Download size={16} />
      </button>

      <span className="text-xs tabular-nums text-[var(--color-text-muted)] w-10 text-right">
        {formatDuration(track.durationSec)}
      </span>
    </div>
  );
}
