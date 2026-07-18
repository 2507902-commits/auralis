'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { tracks, artists, albums, playlists, genres } from '@/lib/mockData';
import { getPublishedSongs } from '@/lib/queries';
import { TrackCard } from '@/components/TrackCard';
import { GlassCard } from '@/components/GlassCard';
import Image from 'next/image';
import Link from 'next/link';
import type { Track } from '@/types';

const tabs = ['All', 'Songs', 'Artists', 'Albums', 'Playlists'] as const;

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageInner />
    </Suspense>
  );
}

function SearchPageInner() {
  const params = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<(typeof tabs)[number]>('All');
  const [realTracks, setRealTracks] = useState<Track[]>([]);

  useEffect(() => {
    getPublishedSongs(50).then(setRealTracks);
  }, []);

  const q = query.trim().toLowerCase();
  const allTracks = useMemo(() => [...realTracks, ...tracks], [realTracks]);

  const matchedTracks = useMemo(
    () => (q ? allTracks.filter((t) => t.title.toLowerCase().includes(q) || t.artist.name.toLowerCase().includes(q)) : allTracks),
    [q, allTracks]
  );
  const matchedArtists = useMemo(
    () => (q ? artists.filter((a) => a.name.toLowerCase().includes(q)) : artists),
    [q]
  );
  const matchedAlbums = useMemo(
    () => (q ? albums.filter((al) => al.title.toLowerCase().includes(q)) : albums),
    [q]
  );
  const matchedPlaylists = useMemo(
    () => (q ? playlists.filter((p) => p.title.toLowerCase().includes(q)) : playlists),
    [q]
  );

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search songs, artists, albums, playlists"
        aria-label="Search"
        className="mb-6 w-full max-w-xl rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-accent)]"
      />

      {!q && (
        <section className="mb-8">
          <h2 className="mb-3 font-[var(--font-display)] text-xl font-semibold">Browse genres</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {genres.map((g) => (
              <button
                key={g.id}
                onClick={() => setQuery(g.name)}
                className="flex h-20 items-end rounded-[var(--radius-card)] p-3 text-left text-sm font-semibold text-white"
                style={{ background: `linear-gradient(135deg, ${g.colorHex}, #0b0c10)` }}
              >
                {g.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="mb-6 flex gap-2 overflow-x-auto rail-scroll">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
              tab === t ? 'bg-[var(--color-accent)] text-white' : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {(tab === 'All' || tab === 'Songs') && matchedTracks.length > 0 && (
        <section className="mb-10">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--color-text-faint)]">Songs</h3>
          <div className="flex flex-wrap gap-4">
            {matchedTracks.map((t) => <TrackCard key={t.id} track={t} queue={matchedTracks} />)}
          </div>
        </section>
      )}

      {(tab === 'All' || tab === 'Artists') && matchedArtists.length > 0 && (
        <section className="mb-10">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--color-text-faint)]">Artists</h3>
          <div className="flex flex-wrap gap-6">
            {matchedArtists.map((a) => (
              <Link key={a.id} href={`/artist/${a.id}`} className="w-28 text-center">
                <Image src={a.avatarUrl} alt="" width={112} height={112} className="mx-auto h-28 w-28 rounded-full object-cover" />
                <p className="mt-2 truncate text-sm font-medium">{a.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {(tab === 'All' || tab === 'Albums') && matchedAlbums.length > 0 && (
        <section className="mb-10">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--color-text-faint)]">Albums</h3>
          <div className="flex flex-wrap gap-4">
            {matchedAlbums.map((al) => (
              <Link key={al.id} href={`/album/${al.id}`} className="w-40">
                <Image src={al.coverUrl} alt="" width={160} height={160} className="aspect-square w-full rounded-[var(--radius-card)] object-cover" />
                <p className="mt-2 truncate text-sm font-medium">{al.title}</p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">{al.artist.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {(tab === 'All' || tab === 'Playlists') && matchedPlaylists.length > 0 && (
        <section>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--color-text-faint)]">Playlists</h3>
          <div className="flex flex-wrap gap-4">
            {matchedPlaylists.map((pl) => (
              <Link key={pl.id} href={`/playlist/${pl.id}`} className="w-44">
                <GlassCard className="p-3">
                  <Image src={pl.coverUrl} alt="" width={176} height={176} className="aspect-square w-full rounded-lg object-cover" />
                  <p className="mt-2 truncate text-sm font-medium">{pl.title}</p>
                </GlassCard>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}