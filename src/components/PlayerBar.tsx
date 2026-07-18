'use client';

import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1,
  Volume2, Volume1, VolumeX, Maximize2, Minimize2, Heart, ListMusic,
} from 'lucide-react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { formatDuration, cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';

export function PlayerBar() {
  const {
    currentTrack, isPlaying, togglePlay, next, previous,
    shuffle, toggleShuffle, repeat, cycleRepeat,
    volume, setVolume, progressSec, setProgress,
    isFullscreen, setFullscreen,
  } = usePlayerStore();

  const track = currentTrack();
  const [liked, setLiked] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load a new <audio> source whenever the current track changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (audio.src !== track.audioUrl) {
      audio.src = track.audioUrl;
      audio.currentTime = 0;
    }
  }, [track?.id, track?.audioUrl]);

  // Play/pause the real element whenever the store's isPlaying flag changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch((err) => console.error('Playback failed:', err));
    } else {
      audio.pause();
    }
  }, [isPlaying, track?.id]);

  // Keep volume in sync.
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // Report real playback position back into the store, and advance the
  // queue automatically when a track finishes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setProgress(audio.currentTime);
    const onEnded = () => next();
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, [setProgress, next]);

  // When the user drags the seek bar, jump the real element to that time.
  const handleSeek = (seconds: number) => {
    setProgress(seconds);
    if (audioRef.current) audioRef.current.currentTime = seconds;
  };

  const RepeatIcon = repeat === 'one' ? Repeat1 : Repeat;
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <>
      {/* Always rendered (even with no track) so audioRef is stable from
          mount — otherwise the listener-attaching effect above runs once
          against a null ref and never gets a chance to reattach. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audioRef} preload="metadata" />

      {track && (
        <>
      <div className="glass sticky bottom-0 z-40 grid grid-cols-3 items-center gap-4 border-t px-4 py-3">
        {/* Now playing */}
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={() => setFullscreen(true)} className="shrink-0" aria-label="Open full-screen player">
            <Image src={track.coverUrl} alt="" width={48} height={48} className="h-12 w-12 rounded-md object-cover" />
          </button>
          <div className="min-w-0 hidden sm:block">
            <p className="truncate text-sm font-medium">{track.title}</p>
            <p className="truncate text-xs text-[var(--color-text-muted)]">{track.artist.name}</p>
          </div>
          <button
            onClick={() => setLiked((v) => !v)}
            aria-label={liked ? 'Unlike' : 'Like'}
            className="ml-2 hidden text-[var(--color-text-muted)] hover:text-[var(--color-accent-2)] sm:block"
          >
            <Heart size={16} fill={liked ? 'var(--color-accent-2)' : 'none'} />
          </button>
        </div>

        {/* Transport controls + seek */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-4">
            <button
              onClick={toggleShuffle}
              aria-label="Toggle shuffle"
              aria-pressed={shuffle}
              className={cn('text-[var(--color-text-muted)] hover:text-[var(--color-text)]', shuffle && 'text-[var(--color-accent)]')}
            >
              <Shuffle size={16} />
            </button>
            <button onClick={previous} aria-label="Previous track" className="text-[var(--color-text)] hover:text-[var(--color-accent)]">
              <SkipBack size={18} />
            </button>
            <button
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-text)] text-[var(--color-void)] hover:scale-105 transition-transform"
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
            </button>
            <button onClick={next} aria-label="Next track" className="text-[var(--color-text)] hover:text-[var(--color-accent)]">
              <SkipForward size={18} />
            </button>
            <button
              onClick={cycleRepeat}
              aria-label="Toggle repeat"
              aria-pressed={repeat !== 'off'}
              className={cn('text-[var(--color-text-muted)] hover:text-[var(--color-text)]', repeat !== 'off' && 'text-[var(--color-accent)]')}
            >
              <RepeatIcon size={16} />
            </button>
          </div>

          <div className="flex w-full max-w-md items-center gap-2">
            <span className="w-9 text-right text-[10px] tabular-nums text-[var(--color-text-faint)]">
              {formatDuration(progressSec)}
            </span>
            <input
              type="range"
              min={0}
              max={track.durationSec}
              value={progressSec}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Seek"
              className="h-1 flex-1 accent-[var(--color-accent)]"
            />
            <span className="w-9 text-[10px] tabular-nums text-[var(--color-text-faint)]">
              {formatDuration(track.durationSec)}
            </span>
          </div>
        </div>

        {/* Volume + queue + fullscreen */}
        <div className="hidden items-center justify-end gap-3 md:flex">
          <button aria-label="Queue" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
            <ListMusic size={16} />
          </button>
          <VolumeIcon size={16} className="text-[var(--color-text-muted)]" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="w-24 accent-[var(--color-accent)]"
          />
          <button
            onClick={() => setFullscreen(true)}
            aria-label="Expand player"
            className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          >
            <Maximize2 size={16} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isFullscreen && (
          <FullscreenPlayer onClose={() => setFullscreen(false)} />
        )}
      </AnimatePresence>
        </>
      )}
    </>
  );
}

function FullscreenPlayer({ onClose }: { onClose: () => void }) {
  const { currentTrack, isPlaying, togglePlay, next, previous, progressSec } = usePlayerStore();
  const track = currentTrack();
  const [showLyrics, setShowLyrics] = useState(false);
  if (!track) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      className="fixed inset-0 z-50 flex flex-col bg-[var(--color-void)] p-6 md:p-12"
    >
      <button
        onClick={onClose}
        aria-label="Minimize player"
        className="self-end text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
      >
        <Minimize2 size={20} />
      </button>

      <div className="flex flex-1 flex-col items-center justify-center gap-8 md:flex-row md:gap-16">
        <motion.div
          animate={{ rotate: isPlaying ? 360 : 0 }}
          transition={{ repeat: isPlaying ? Infinity : 0, ease: 'linear', duration: 20 }}
          className="groove-ring"
        >
          <Image
            src={track.coverUrl}
            alt=""
            width={360}
            height={360}
            className="h-64 w-64 rounded-2xl object-cover shadow-2xl md:h-80 md:w-80"
          />
        </motion.div>

        <div className="w-full max-w-md text-center md:text-left">
          {showLyrics ? (
            <pre className="max-h-80 overflow-y-auto whitespace-pre-wrap font-[var(--font-body)] text-sm text-[var(--color-text-muted)]">
              {track.lyrics ?? 'Lyrics not available for this track.'}
            </pre>
          ) : (
            <>
              <h1 className="font-[var(--font-display)] text-3xl font-semibold md:text-4xl">{track.title}</h1>
              <p className="mt-2 text-[var(--color-text-muted)]">{track.artist.name}</p>
            </>
          )}

          <div className="mt-8 flex items-center justify-center gap-6 md:justify-start">
            <button onClick={previous} aria-label="Previous track"><SkipBack size={22} /></button>
            <button
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-text)] text-[var(--color-void)]"
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-0.5" />}
            </button>
            <button onClick={next} aria-label="Next track"><SkipForward size={22} /></button>
          </div>

          <button
            onClick={() => setShowLyrics((v) => !v)}
            className="mt-6 text-xs font-medium uppercase tracking-wide text-[var(--color-text-faint)] hover:text-[var(--color-accent)]"
          >
            {showLyrics ? 'Show artwork' : 'Show lyrics'}
          </button>

          <p className="mt-4 text-xs tabular-nums text-[var(--color-text-faint)]">
            {formatDuration(progressSec)} / {formatDuration(track.durationSec)}
          </p>
        </div>
      </div>
    </motion.div>
  );
}