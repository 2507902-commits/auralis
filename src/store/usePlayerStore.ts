import { create } from 'zustand';
import type { Track, RepeatMode } from '@/types';

interface PlayerState {
  queue: Track[];
  currentIndex: number;
  isPlaying: boolean;
  isFullscreen: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number; // 0-1
  progressSec: number;

  currentTrack: () => Track | undefined;
  playTrack: (track: Track, queue?: Track[]) => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (v: number) => void;
  setProgress: (s: number) => void;
  setFullscreen: (v: boolean) => void;
  enqueue: (track: Track) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  isFullscreen: false,
  shuffle: false,
  repeat: 'off',
  volume: 0.8,
  progressSec: 0,

  currentTrack: () => {
    const { queue, currentIndex } = get();
    return currentIndex >= 0 ? queue[currentIndex] : undefined;
  },

  playTrack: (track, queue) => {
    if (queue) {
      const idx = queue.findIndex((t) => t.id === track.id);
      set({ queue, currentIndex: idx >= 0 ? idx : 0, isPlaying: true, progressSec: 0 });
    } else {
      set((state) => {
        const existingIdx = state.queue.findIndex((t) => t.id === track.id);
        if (existingIdx >= 0) {
          return { currentIndex: existingIdx, isPlaying: true, progressSec: 0 };
        }
        return {
          queue: [...state.queue, track],
          currentIndex: state.queue.length,
          isPlaying: true,
          progressSec: 0,
        };
      });
    }
  },

  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),

  next: () => {
    const { queue, currentIndex, shuffle, repeat } = get();
    if (queue.length === 0) return;
    if (repeat === 'one') {
      set({ progressSec: 0, isPlaying: true });
      return;
    }
    let nextIdx: number;
    if (shuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = currentIndex + 1;
      if (nextIdx >= queue.length) {
        nextIdx = repeat === 'all' ? 0 : currentIndex;
      }
    }
    set({ currentIndex: nextIdx, progressSec: 0, isPlaying: true });
  },

  previous: () => {
    const { currentIndex } = get();
    const prevIdx = Math.max(0, currentIndex - 1);
    set({ currentIndex: prevIdx, progressSec: 0, isPlaying: true });
  },

  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),

  cycleRepeat: () =>
    set((s) => ({
      repeat: s.repeat === 'off' ? 'all' : s.repeat === 'all' ? 'one' : 'off',
    })),

  setVolume: (v) => set({ volume: Math.min(1, Math.max(0, v)) }),
  setProgress: (s) => set({ progressSec: s }),
  setFullscreen: (v) => set({ isFullscreen: v }),

  enqueue: (track) => set((s) => ({ queue: [...s.queue, track] })),
}));
