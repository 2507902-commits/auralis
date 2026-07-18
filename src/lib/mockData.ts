import type { Track, Album, Artist, Playlist, Genre } from '@/types';

// Placeholder audio (royalty-free sample) and artwork (Unsplash source) —
// swap for real catalog data once the API routes are connected to Postgres.
const SAMPLE_AUDIO = 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg';
const cover = (seed: string) => `https://picsum.photos/seed/${seed}/400/400`;

export const genres: Genre[] = [
  { id: 'g1', name: 'Afrobeat', colorHex: '#ff6b4a' },
  { id: 'g2', name: 'Hip Hop', colorHex: '#7c5cfc' },
  { id: 'g3', name: 'Gospel', colorHex: '#f5c451' },
  { id: 'g4', name: 'R&B', colorHex: '#4ad0ff' },
  { id: 'g5', name: 'Pop', colorHex: '#ff4a9e' },
  { id: 'g6', name: 'Amapiano', colorHex: '#5cfc9d' },
];

export const artists: Artist[] = [
  { id: 'a1', name: 'Nairobi Nights', avatarUrl: cover('artist1'), followers: 184000, verified: true, bio: 'Nairobi-born producer blending Afrobeat rhythms with late-night synths.' },
  { id: 'a2', name: 'Wema Sol', avatarUrl: cover('artist2'), followers: 92000, verified: true, bio: 'Soulful vocalist known for gospel-inflected R&B.' },
  { id: 'a3', name: 'Kito Rae', avatarUrl: cover('artist3'), followers: 341000, verified: true, bio: 'Hip hop artist and songwriter.' },
  { id: 'a4', name: 'Sable Moon', avatarUrl: cover('artist4'), followers: 55000, bio: 'Dream-pop duo from the coast.' },
];

export const albums: Album[] = [
  { id: 'al1', title: 'Midnight Matatu', coverUrl: cover('album1'), artist: artists[0], releaseDate: '2026-03-14', type: 'album', trackCount: 10, genre: genres[0] },
  { id: 'al2', title: 'Grace Notes', coverUrl: cover('album2'), artist: artists[1], releaseDate: '2026-05-02', type: 'ep', trackCount: 6, genre: genres[2] },
  { id: 'al3', title: 'Concrete Psalms', coverUrl: cover('album3'), artist: artists[2], releaseDate: '2026-06-20', type: 'album', trackCount: 14, genre: genres[1] },
  { id: 'al4', title: 'Tidewater', coverUrl: cover('album4'), artist: artists[3], releaseDate: '2026-01-11', type: 'album', trackCount: 9, genre: genres[3] },
];

function makeTrack(id: string, title: string, artist: Artist, album: Album, durationSec: number): Track {
  return {
    id,
    title,
    artist: { id: artist.id, name: artist.name },
    album: { id: album.id, title: album.title, coverUrl: album.coverUrl },
    durationSec,
    audioUrl: SAMPLE_AUDIO,
    coverUrl: album.coverUrl,
    genre: album.genre,
    playCount: Math.floor(Math.random() * 900000) + 1000,
    downloadable: true,
    availableQualities: ['128', '320', 'flac'],
    lyrics: `[Verse]\nPlaceholder lyric line for "${title}"\nSwap in real synced lyrics via the API\n\n[Chorus]\nThis is demo content only`,
  };
}

export const tracks: Track[] = [
  makeTrack('t1', 'Matatu Route 44', artists[0], albums[0], 214),
  makeTrack('t2', 'City Lights, Low Beams', artists[0], albums[0], 187),
  makeTrack('t3', 'Amen Corner', artists[1], albums[1], 231),
  makeTrack('t4', 'Still Waters', artists[1], albums[1], 198),
  makeTrack('t5', 'Concrete Psalms', artists[2], albums[2], 245),
  makeTrack('t6', 'Corner Store Prophet', artists[2], albums[2], 176),
  makeTrack('t7', 'Tidewater', artists[3], albums[3], 260),
  makeTrack('t8', 'Salt Air', artists[3], albums[3], 203),
];

export const playlists: Playlist[] = [
  { id: 'p1', title: 'Nairobi Drive Time', description: 'Afrobeat and amapiano for the evening commute', coverUrl: cover('pl1'), ownerId: 'system', ownerName: 'Auralis', isPublic: true, isCollaborative: false, trackIds: ['t1', 'a2', 't7'], createdAt: '2026-04-01' },
  { id: 'p2', title: 'Sunday Morning', description: 'Gospel and soul to start the week', coverUrl: cover('pl2'), ownerId: 'system', ownerName: 'Auralis', isPublic: true, isCollaborative: false, trackIds: ['t3', 't4'], createdAt: '2026-04-01' },
  { id: 'p3', title: 'Late Night Sessions', description: 'Hip hop for after hours', coverUrl: cover('pl3'), ownerId: 'system', ownerName: 'Auralis', isPublic: true, isCollaborative: true, trackIds: ['t5', 't6'], createdAt: '2026-04-01' },
];

export const trending = tracks.slice(0, 6);
export const newReleases = albums;
export const featuredPlaylists = playlists;
export const recentlyPlayed = [tracks[2], tracks[5], tracks[0], tracks[7]];
export const recommended = [tracks[1], tracks[4], tracks[6], tracks[3]];
