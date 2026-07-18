'use client';

import { use, useState } from 'react';
import Image from 'next/image';
import { Play, UserPlus, UserCheck } from 'lucide-react';
import { artists, tracks, albums } from '@/lib/mockData';
import { TrackRow } from '@/components/TrackRow';
import { SectionRail } from '@/components/SectionRail';
import { usePlayerStore } from '@/store/usePlayerStore';
import { formatFollowers } from '@/lib/utils';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default function ArtistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const artist = artists.find((a) => a.id === id);
  const [following, setFollowing] = useState(false);
  const { playTrack } = usePlayerStore();

  if (!artist) notFound();

  const popularTracks = tracks.filter((t) => t.artist.id === id).slice(0, 5);
  const artistAlbums = albums.filter((al) => al.artist.id === id);
  const related = artists.filter((a) => a.id !== id).slice(0, 4);

  return (
    <div>
      <div className="mb-8 flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
        <Image
          src={artist.avatarUrl}
          alt={`${artist.name} portrait`}
          width={180}
          height={180}
          className="h-40 w-40 rounded-full object-cover shadow-xl md:h-44 md:w-44"
        />
        <div>
          {artist.verified && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-accent)]">Verified Artist</p>
          )}
          <h1 className="font-[var(--font-display)] text-4xl font-bold md:text-6xl">{artist.name}</h1>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            {formatFollowers(artist.followers)} followers
          </p>
          <div className="mt-4 flex items-center justify-center gap-3 md:justify-start">
            <button
              onClick={() => popularTracks[0] && playTrack(popularTracks[0], popularTracks)}
              className="flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              <Play size={16} /> Play
            </button>
            <button
              onClick={() => setFollowing((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium hover:bg-[var(--color-surface-2)]"
            >
              {following ? <UserCheck size={16} /> : <UserPlus size={16} />}
              {following ? 'Following' : 'Follow'}
            </button>
          </div>
        </div>
      </div>

      <section className="mb-10">
        <h2 className="mb-3 font-[var(--font-display)] text-xl font-semibold">Popular</h2>
        <div className="flex flex-col">
          {popularTracks.map((t, i) => (
            <TrackRow key={t.id} track={t} index={i} queue={popularTracks} />
          ))}
        </div>
      </section>

      {artistAlbums.length > 0 && (
        <SectionRail title="Albums & singles">
          {artistAlbums.map((al) => (
            <Link key={al.id} href={`/album/${al.id}`} className="w-40 shrink-0">
              <Image src={al.coverUrl} alt="" width={160} height={160} className="aspect-square w-full rounded-[var(--radius-card)] object-cover" />
              <p className="mt-2 truncate text-sm font-medium">{al.title}</p>
              <p className="truncate text-xs text-[var(--color-text-muted)] capitalize">{al.type} · {new Date(al.releaseDate).getFullYear()}</p>
            </Link>
          ))}
        </SectionRail>
      )}

      {artist.bio && (
        <section className="mb-10 max-w-2xl">
          <h2 className="mb-3 font-[var(--font-display)] text-xl font-semibold">About</h2>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">{artist.bio}</p>
        </section>
      )}

      <SectionRail title="Fans also like">
        {related.map((a) => (
          <Link key={a.id} href={`/artist/${a.id}`} className="w-32 shrink-0 text-center">
            <Image src={a.avatarUrl} alt="" width={128} height={128} className="mx-auto h-32 w-32 rounded-full object-cover" />
            <p className="mt-2 truncate text-sm font-medium">{a.name}</p>
          </Link>
        ))}
      </SectionRail>
    </div>
  );
}
