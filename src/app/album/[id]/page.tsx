'use client';

import { use, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Play, Download, Heart } from 'lucide-react';
import { albums, tracks } from '@/lib/mockData';
import { TrackRow } from '@/components/TrackRow';
import { usePlayerStore } from '@/store/usePlayerStore';
import { formatDuration } from '@/lib/utils';
import { DownloadModal } from '@/components/DownloadModal';
import type { Track } from '@/types';

export default function AlbumPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const album = albums.find((a) => a.id === id);
  const { playTrack } = usePlayerStore();
  const [liked, setLiked] = useState(false);
  const [downloadTarget, setDownloadTarget] = useState<Track | Track[] | null>(null);

  if (!album) notFound();

  const albumTracks = tracks.filter((t) => t.album?.id === id);
  const totalSeconds = albumTracks.reduce((sum, t) => sum + t.durationSec, 0);

  return (
    <div>
      <div className="mb-6 flex flex-col items-center gap-6 md:flex-row md:items-end">
        <Image
          src={album.coverUrl}
          alt={`${album.title} cover art`}
          width={220}
          height={220}
          className="h-52 w-52 rounded-[var(--radius-card)] object-cover shadow-2xl"
        />
        <div className="text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-faint)] capitalize">{album.type}</p>
          <h1 className="font-[var(--font-display)] text-3xl font-bold md:text-5xl">{album.title}</h1>
          <p className="mt-3 text-sm text-[var(--color-text-muted)]">
            <Link href={`/artist/${album.artist.id}`} className="font-medium text-[var(--color-text)] hover:underline">
              {album.artist.name}
            </Link>
            {' · '}
            {new Date(album.releaseDate).getFullYear()} · {album.trackCount} songs · {formatDuration(totalSeconds)}
          </p>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => albumTracks[0] && playTrack(albumTracks[0], albumTracks)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent)] text-white hover:opacity-90"
          aria-label="Play album"
        >
          <Play size={20} className="ml-0.5" />
        </button>
        <button
          onClick={() => setLiked((v) => !v)}
          aria-pressed={liked}
          aria-label="Like album"
          className="text-[var(--color-text-muted)] hover:text-[var(--color-accent-2)]"
        >
          <Heart size={22} fill={liked ? 'var(--color-accent-2)' : 'none'} className={liked ? 'text-[var(--color-accent-2)]' : ''} />
        </button>
        <button
          onClick={() => setDownloadTarget(albumTracks)}
          className="flex items-center gap-2 rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-medium hover:bg-[var(--color-surface-2)]"
        >
          <Download size={16} /> Download album
        </button>
      </div>

      <div className="flex flex-col">
        {albumTracks.map((t, i) => (
          <TrackRow key={t.id} track={t} index={i} queue={albumTracks} onDownload={(track) => setDownloadTarget(track)} />
        ))}
      </div>

      {downloadTarget && (
        <DownloadModal target={downloadTarget} onClose={() => setDownloadTarget(null)} />
      )}
    </div>
  );
}
