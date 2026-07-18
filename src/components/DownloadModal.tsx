'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { X, Check } from 'lucide-react';
import type { AudioQuality, Track } from '@/types';
import { useDownloadsStore } from '@/store/useDownloadsStore';

const QUALITY_OPTIONS: { value: AudioQuality; label: string; hint: string }[] = [
  { value: '128', label: '128 kbps', hint: 'Smallest file, good for mobile data' },
  { value: '320', label: '320 kbps', hint: 'High quality, standard choice' },
  { value: 'flac', label: 'FLAC', hint: 'Lossless, largest file size' },
];

interface DownloadModalProps {
  target: Track | Track[];
  onClose: () => void;
}

export function DownloadModal({ target, onClose }: DownloadModalProps) {
  const [quality, setQuality] = useState<AudioQuality>('320');
  const startDownload = useDownloadsStore((s) => s.startDownload);
  const tracks = Array.isArray(target) ? target : [target];

  const handleConfirm = () => {
    tracks.forEach((t) => startDownload(t, quality));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="glass w-full max-w-sm rounded-[var(--radius-card)] p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-[var(--font-display)] text-lg font-semibold">
            Download {tracks.length > 1 ? `${tracks.length} songs` : tracks[0].title}
          </h2>
          <button onClick={onClose} aria-label="Close" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
            <X size={18} />
          </button>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-faint)]">
          Choose quality
        </p>
        <div className="mb-6 flex flex-col gap-2">
          {QUALITY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setQuality(opt.value)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors ${
                quality === opt.value
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/10'
                  : 'border-[var(--color-border)] hover:bg-[var(--color-surface-2)]'
              }`}
            >
              <span>
                <span className="block text-sm font-medium">{opt.label}</span>
                <span className="block text-xs text-[var(--color-text-muted)]">{opt.hint}</span>
              </span>
              {quality === opt.value && <Check size={16} className="text-[var(--color-accent)]" />}
            </button>
          ))}
        </div>

        <button
          onClick={handleConfirm}
          className="w-full rounded-full bg-[var(--color-accent)] py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          Download
        </button>
      </motion.div>
    </div>
  );
}
