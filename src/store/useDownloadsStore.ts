import { create } from 'zustand';
import type { AudioQuality, DownloadItem, Track } from '@/types';

interface DownloadsState {
  items: DownloadItem[];
  startDownload: (track: Track, quality: AudioQuality) => void;
}

/**
 * In production this posts to POST /api/downloads (see README/API section),
 * which streams the file and records the entry in the `downloads` table.
 * Here we simulate progress client-side so the UI is fully demonstrable
 * without a live backend.
 */
export const useDownloadsStore = create<DownloadsState>((set, get) => ({
  items: [],

  startDownload: (track, quality) => {
    const id = `${track.id}-${quality}-${Date.now()}`;
    const item: DownloadItem = { id, track, quality, progress: 0, status: 'queued' };
    set((s) => ({ items: [item, ...s.items] }));

    set((s) => ({
      items: s.items.map((it) => (it.id === id ? { ...it, status: 'downloading' } : it)),
    }));

    const interval = setInterval(() => {
      const current = get().items.find((it) => it.id === id);
      if (!current || current.progress >= 100) {
        clearInterval(interval);
        return;
      }
      set((s) => ({
        items: s.items.map((it) =>
          it.id === id
            ? {
                ...it,
                progress: Math.min(100, it.progress + 20),
                status: it.progress + 20 >= 100 ? 'complete' : 'downloading',
              }
            : it
        ),
      }));
    }, 400);
  },
}));
