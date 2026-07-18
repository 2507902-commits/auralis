import { supabase } from './supabase';
import type { Track } from '@/types';

interface SongRow {
  id: string;
  title: string;
  duration_sec: number;
  audio_url_320: string | null;
  cover_url: string | null;
  play_count: number;
  created_at: string;
  artist: { id: string; name: string } | null;
}

function rowToTrack(row: SongRow): Track {
  return {
    id: row.id,
    title: row.title,
    artist: { id: row.artist?.id ?? '', name: row.artist?.name ?? 'Unknown artist' },
    durationSec: row.duration_sec,
    audioUrl: row.audio_url_320 ?? '',
    coverUrl: row.cover_url ?? '/icons/icon-512.png',
    playCount: row.play_count,
    downloadable: true,
    availableQualities: ['320'],
  };
}

/** Real, published songs from the database — most recently uploaded first. */
export async function getPublishedSongs(limit = 20): Promise<Track[]> {
  const { data, error } = await supabase
    .from('songs')
    .select('id, title, duration_sec, audio_url_320, cover_url, play_count, created_at, artist:artists(id, name)')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    if (error) console.error('[getPublishedSongs]', error.message);
    return [];
  }
  return (data as unknown as SongRow[]).map(rowToTrack);
}

/** Simple case-insensitive title/search across real published songs. */
export async function searchPublishedSongs(query: string, limit = 20): Promise<Track[]> {
  if (!query.trim()) return [];
  const { data, error } = await supabase
    .from('songs')
    .select('id, title, duration_sec, audio_url_320, cover_url, play_count, created_at, artist:artists(id, name)')
    .eq('status', 'published')
    .ilike('title', `%${query.trim()}%`)
    .limit(limit);

  if (error || !data) {
    if (error) console.error('[searchPublishedSongs]', error.message);
    return [];
  }
  return (data as unknown as SongRow[]).map(rowToTrack);
}
