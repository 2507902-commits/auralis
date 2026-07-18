'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Play, Pause } from 'lucide-react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { cn } from '@/lib/utils';
import type { Track } from '@/types';

interface TrackCardProps {
  track: Track;
  subtitle?: string;
  queue?: Track[];
}

export function TrackCard({ track, subtitle, queue }: TrackCardProps) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();
  const isCurrent = currentTrack()?.id === track.id;

  const handlePlay = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track, queue);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="group w-40 shrink-0 md:w-44"
    >
      <div className="groove-ring relative overflow-hidden rounded-[var(--radius-card)]">
        <Image
          src={track.coverUrl}
          alt={`${track.title} cover art`}
          width={200}
          height={200}
          className="aspect-square w-full object-cover"
        />
        <button
          onClick={handlePlay}
          aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          className={cn(
            'absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full',
            'bg-[var(--color-accent)] text-white shadow-lg opacity-0 translate-y-2',
            'transition-all duration-200 group-hover:opacity-100',
            'hover:scale-105 focus-visible:opacity-100 focus-visible:translate-y-0',
            isCurrent && 'opacity-100 translate-y-0'
          )}
        >
          {isCurrent && isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
        </button>
      </div>
      <div className="mt-2">
        <p className="truncate text-sm font-medium text-[var(--color-text)]">{track.title}</p>
        <p className="truncate text-xs text-[var(--color-text-muted)]">
          {subtitle ?? track.artist.name}
        </p>
      </div>
    </motion.div>
  );
}
