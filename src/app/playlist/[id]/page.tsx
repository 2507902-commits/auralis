'use client';

import { use, useState } from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Play, Download, Users } from 'lucide-react';
import { playlists, tracks } from '@/lib/mockData';
import { TrackRow } from '@/components/TrackRow';
import { usePlayerStore } from '@/store/usePlayerStore';
import { DownloadModal } from '@/components/DownloadModal';
import type { Track } from '@/types';

export default function PlaylistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const playlist = playlists.find((p) => p.id === id);
  const { playTrack } = usePlayerStore();
  const [downloadTarget, setDownloadTarget] = useState<Track | Track[] | null>(null);

  if (!playlist) notFound();

  // Demo data isn't fully cross-referenced by id; fall back to first few tracks.
  const playlistTracks = tracks.filter((t) => playlist.trackIds.includes(t.id)).length
    ? tracks.filter((t) => playlist.trackIds.includes(t.id))
    : tracks.slice(0, 4);

  return (
    <div>
      <div className="mb-6 flex flex-col items-center gap-6 md:flex-row md:items-end">
        <Image
          src={playlist.coverUrl}
          alt={`${playlist.title} cover art`}
          width={220}
          height={220}
          className="h-52 w-52 rounded-[var(--radius-card)] object-cover shadow-2xl"
        />
        <div className="text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-faint)]">
            {playlist.isPublic ? 'Public playlist' : 'Private playlist'}
          </p>
          <h1 className="font-[var(--font-display)] text-3xl font-bold md:text-5xl">{playlist.title}</h1>
          {playlist.description && (
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">{playlist.description}</p>
          )}
          <p className="mt-3 flex items-center justify-center gap-1 text-sm text-[var(--color-text-muted)] md:justify-start">
            {playlist.ownerName} · {playlistTracks.length} songs
            {playlist.isCollaborative && (
              <span className="ml-2 inline-flex items-center gap-1 text-xs text-[var(--color-accent)]">
                <Users size={12} /> Collaborative
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={() => playlistTracks[0] && playTrack(playlistTracks[0], playlistTracks)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent)] text-white hover:opacity-90"
          aria-label="Play playlist"
        >
          <Play size={20} className="ml-0.5" />
        </button>
        <button
          onClick={() => setDownloadTarget(playlistTracks)}
          className="flex items-center gap-2 rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-medium hover:bg-[var(--color-surface-2)]"
        >
          <Download size={16} /> Download playlist
        </button>
      </div>

      <div className="flex flex-col">
        {playlistTracks.map((t, i) => (
          <TrackRow key={t.id} track={t} index={i} queue={playlistTracks} onDownload={(track) => setDownloadTarget(track)} />
        ))}
      </div>

      {downloadTarget && <DownloadModal target={downloadTarget} onClose={() => setDownloadTarget(null)} />}
    </div>
  );
}
