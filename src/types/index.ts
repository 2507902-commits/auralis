// Core domain types shared across the app.
// Mirrors the tables defined in supabase/schema.sql

export type AudioQuality = '128' | '320' | 'flac';

export interface Artist {
  id: string;
  name: string;
  avatarUrl: string;
  bannerUrl?: string;
  bio?: string;
  followers: number;
  verified?: boolean;
}

export interface Genre {
  id: string;
  name: string;
  colorHex: string;
}

export interface Album {
  id: string;
  title: string;
  coverUrl: string;
  artist: Pick<Artist, 'id' | 'name'>;
  releaseDate: string; // ISO date
  type: 'album' | 'single' | 'ep';
  trackCount: number;
  genre?: Genre;
}

export interface Track {
  id: string;
  title: string;
  artist: Pick<Artist, 'id' | 'name'>;
  album?: Pick<Album, 'id' | 'title' | 'coverUrl'>;
  durationSec: number;
  audioUrl: string;
  coverUrl: string;
  genre?: Genre;
  lyrics?: string;
  playCount?: number;
  downloadable?: boolean;
  availableQualities?: AudioQuality[];
}

export interface Playlist {
  id: string;
  title: string;
  description?: string;
  coverUrl: string;
  ownerId: string;
  ownerName: string;
  isPublic: boolean;
  isCollaborative: boolean;
  trackIds: string[];
  createdAt: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  role: 'listener' | 'artist' | 'admin';
  audioQuality: AudioQuality;
  downloadQuality: AudioQuality;
  createdAt: string;
}

export interface DownloadItem {
  id: string;
  track: Track;
  quality: AudioQuality;
  progress: number; // 0-100
  status: 'queued' | 'downloading' | 'complete' | 'failed';
}

export type RepeatMode = 'off' | 'all' | 'one';
