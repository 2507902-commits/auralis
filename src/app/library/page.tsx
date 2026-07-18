'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { recentlyPlayed, playlists } from '@/lib/mockData';
import { TrackRow } from '@/components/TrackRow';
import { useDownloadsStore } from '@/store/useDownloadsStore';
import Image from 'next/image';
import Link from 'next/link';

const tabs = ['playlists', 'liked', 'downloads', 'history'] as const;
type Tab = (typeof tabs)[number];

export default function LibraryPage() {
  return (
    <Suspense fallback={null}>
      <LibraryInner />
    </Suspense>
  );
}

function LibraryInner() {
  const params = useSearchParams();
  const initial = (params.get('tab') as Tab) ?? 'playlists';
  const [tab, setTab] = useState<Tab>(tabs.includes(initial) ? initial : 'playlists');
  const downloads = useDownloadsStore((s) => s.items);

  return (
    <div>
      <h1 className="mb-6 font-[var(--font-display)] text-3xl font-semibold">Your Library</h1>

      <div className="mb-6 flex gap-2 overflow-x-auto rail-scroll">
        {(['playlists', 'liked', 'downloads', 'history'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium capitalize ${
              tab === t ? 'bg-[var(--color-accent)] text-white' : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
            }`}
          >
            {t === 'liked' ? 'Liked Songs' : t}
          </button>
        ))}
      </div>

      {tab === 'playlists' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {playlists.map((pl) => (
            <Link key={pl.id} href={`/playlist/${pl.id}`}>
              <Image src={pl.coverUrl} alt="" width={180} height={180} className="aspect-square w-full rounded-[var(--radius-card)] object-cover" />
              <p className="mt-2 truncate text-sm font-medium">{pl.title}</p>
            </Link>
          ))}
        </div>
      )}

      {tab === 'liked' && (
        <p className="text-sm text-[var(--color-text-muted)]">
          Songs you like will appear here. Tap the heart icon on any track to add it.
        </p>
      )}

      {tab === 'downloads' && (
        <div className="flex flex-col gap-3">
          {downloads.length === 0 && (
            <p className="text-sm text-[var(--color-text-muted)]">
              No downloads yet. Download a song, album, or playlist to listen offline.
            </p>
          )}
          {downloads.map((d) => (
            <div key={d.id} className="glass flex items-center gap-4 rounded-lg p-3">
              <Image src={d.track.coverUrl} alt="" width={48} height={48} className="h-12 w-12 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{d.track.title}</p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">
                  {d.track.artist.name} · {d.quality.toUpperCase()}
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-2)]">
                  <div
                    className="h-full rounded-full bg-[var(--color-accent)] transition-all"
                    style={{ width: `${d.progress}%` }}
                  />
                </div>
              </div>
              <span className="text-xs capitalize text-[var(--color-text-muted)]">{d.status}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="flex flex-col">
          {recentlyPlayed.map((t, i) => (
            <TrackRow key={t.id} track={t} index={i} queue={recentlyPlayed} />
          ))}
        </div>
      )}
    </div>
  );
}
