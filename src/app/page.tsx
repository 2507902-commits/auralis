import Link from 'next/link';
import { SectionRail } from '@/components/SectionRail';
import { TrackCard } from '@/components/TrackCard';
import { GlassCard } from '@/components/GlassCard';
import Image from 'next/image';
import {
  trending, newReleases, featuredPlaylists, recentlyPlayed, recommended, genres,
} from '@/lib/mockData';
import { getPublishedSongs } from '@/lib/queries';

// Fetch fresh on every request — this page shows real, changing uploads,
// so it can't be statically cached at build time.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const uploadedTracks = await getPublishedSongs();

  return (
    <div>
      <h1 className="mb-8 font-[var(--font-display)] text-3xl font-semibold md:text-4xl">
        {greeting}
      </h1>

      {/* Recently played — quick-access grid */}
      <section className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {recentlyPlayed.map((t) => (
          <Link
            key={t.id}
            href={`/album/${t.album?.id ?? ''}`}
            className="glass flex items-center gap-3 overflow-hidden rounded-lg hover:bg-[var(--color-surface-2)]"
          >
            <Image src={t.coverUrl} alt="" width={56} height={56} className="h-14 w-14 object-cover" />
            <span className="truncate pr-3 text-sm font-medium">{t.title}</span>
          </Link>
        ))}
      </section>

      {uploadedTracks.length > 0 && (
        <SectionRail title="Your uploads">
          {uploadedTracks.map((t) => (
            <TrackCard key={t.id} track={t} queue={uploadedTracks} />
          ))}
        </SectionRail>
      )}

      <SectionRail title="Trending now">
        {trending.map((t) => (
          <TrackCard key={t.id} track={t} queue={trending} />
        ))}
      </SectionRail>

      <SectionRail title="New releases">
        {newReleases.map((album) => (
          <Link key={album.id} href={`/album/${album.id}`} className="group w-40 shrink-0 md:w-44">
            <div className="groove-ring overflow-hidden rounded-[var(--radius-card)]">
              <Image
                src={album.coverUrl}
                alt={`${album.title} cover art`}
                width={200}
                height={200}
                className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
              />
            </div>
            <div className="mt-2">
              <p className="truncate text-sm font-medium">{album.title}</p>
              <p className="truncate text-xs text-[var(--color-text-muted)]">{album.artist.name}</p>
            </div>
          </Link>
        ))}
      </SectionRail>

      <SectionRail title="Featured playlists">
        {featuredPlaylists.map((pl) => (
          <Link key={pl.id} href={`/playlist/${pl.id}`} className="w-44 shrink-0">
            <GlassCard className="p-3">
              <Image
                src={pl.coverUrl}
                alt={`${pl.title} cover art`}
                width={176}
                height={176}
                className="aspect-square w-full rounded-lg object-cover"
              />
              <p className="mt-2 truncate text-sm font-medium">{pl.title}</p>
              <p className="truncate text-xs text-[var(--color-text-muted)]">{pl.description}</p>
            </GlassCard>
          </Link>
        ))}
      </SectionRail>

      <SectionRail title="Recommended for you">
        {recommended.map((t) => (
          <TrackCard key={t.id} track={t} queue={recommended} />
        ))}
      </SectionRail>

      <section>
        <h2 className="mb-4 font-[var(--font-display)] text-xl font-semibold md:text-2xl">
          Browse categories
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {genres.map((g) => (
            <Link
              key={g.id}
              href={`/search?genre=${g.id}`}
              className="flex h-24 items-end rounded-[var(--radius-card)] p-3 text-sm font-semibold text-white"
              style={{ background: `linear-gradient(135deg, ${g.colorHex}, #0b0c10)` }}
            >
              {g.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
