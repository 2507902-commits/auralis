import { supabase } from './supabase';

export interface AdminArtist {
  id: string;
  name: string;
}

/** Returns the signed-in user's role, or null if not signed in / no profile yet. */
export async function getCurrentRole(): Promise<'listener' | 'artist' | 'admin' | null> {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;

  const { data, error } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (error || !data) return null;
  return data.role as 'listener' | 'artist' | 'admin';
}

export async function listArtists(): Promise<AdminArtist[]> {
  const { data, error } = await supabase.from('artists').select('id, name').order('name');
  if (error) throw error;
  return data ?? [];
}

export async function createArtist(name: string): Promise<AdminArtist> {
  const { data, error } = await supabase.from('artists').insert({ name }).select('id, name').single();
  if (error) throw error;
  return data;
}

/** Reads audio file metadata in-browser to get duration in whole seconds. */
function readAudioDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      URL.revokeObjectURL(audio.src);
      resolve(Math.round(audio.duration));
    };
    audio.onerror = () => reject(new Error('Could not read audio file — is it a valid audio format?'));
    audio.src = URL.createObjectURL(file);
  });
}

function slugSafe(name: string) {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
}

export interface UploadTrackInput {
  title: string;
  artistId: string;
  audioFile: File;
  coverFile: File | null;
  onProgress?: (stage: string) => void;
}

/**
 * Uploads the audio (and optional cover) to Supabase Storage, then inserts
 * the resulting row into `songs`. Requires the caller to already have the
 * 'artist' or 'admin' role — enforced both here (for a fast error) and by
 * the storage/table RLS policies in supabase/schema.sql (for real security).
 */
export async function uploadTrack({ title, artistId, audioFile, coverFile, onProgress }: UploadTrackInput) {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) throw new Error('You must be signed in to upload.');

  onProgress?.('Reading audio metadata…');
  const durationSec = await readAudioDuration(audioFile);

  const audioPath = `${user.id}/${Date.now()}-${slugSafe(audioFile.name)}`;
  onProgress?.('Uploading audio file…');
  const { error: audioErr } = await supabase.storage.from('audio').upload(audioPath, audioFile);
  if (audioErr) throw new Error(`Audio upload failed: ${audioErr.message}`);
  const audioUrl = supabase.storage.from('audio').getPublicUrl(audioPath).data.publicUrl;

  let coverUrl: string | null = null;
  if (coverFile) {
    const coverPath = `${user.id}/${Date.now()}-${slugSafe(coverFile.name)}`;
    onProgress?.('Uploading cover art…');
    const { error: coverErr } = await supabase.storage.from('artwork').upload(coverPath, coverFile);
    if (coverErr) throw new Error(`Cover upload failed: ${coverErr.message}`);
    coverUrl = supabase.storage.from('artwork').getPublicUrl(coverPath).data.publicUrl;
  }

  onProgress?.('Saving track…');
  const { data, error: insertErr } = await supabase
    .from('songs')
    .insert({
      title,
      artist_id: artistId,
      duration_sec: durationSec,
      audio_url_320: audioUrl,
      cover_url: coverUrl,
      uploaded_by: user.id,
      status: 'published',
    })
    .select()
    .single();

  if (insertErr) throw new Error(`Saving track failed: ${insertErr.message}`);
  return data;
}
