-- ============================================================
-- Auralis database schema (PostgreSQL / Supabase)
-- Run in the Supabase SQL editor, or via `supabase db push`.
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists pg_trgm;

-- ---------- Users -------------------------------------------------
-- Supabase Auth owns auth.users; this table extends it with app data.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  role text not null default 'listener' check (role in ('listener', 'artist', 'admin')),
  audio_quality text not null default '320' check (audio_quality in ('128', '320', 'flac')),
  download_quality text not null default '320' check (download_quality in ('128', '320', 'flac')),
  created_at timestamptz not null default now()
);

-- ---------- Genres --------------------------------------------------
create table genres (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  color_hex text not null default '#7c5cfc'
);

-- ---------- Artists --------------------------------------------------
create table artists (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references profiles(id) on delete set null, -- claimed artist account, if any
  name text not null,
  avatar_url text,
  banner_url text,
  bio text,
  followers_count integer not null default 0,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);
create index artists_name_trgm on artists using gin (name gin_trgm_ops);

-- ---------- Albums --------------------------------------------------
create table albums (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  cover_url text,
  artist_id uuid not null references artists(id) on delete cascade,
  genre_id uuid references genres(id),
  release_date date not null default current_date,
  type text not null default 'album' check (type in ('album', 'single', 'ep')),
  created_at timestamptz not null default now()
);
create index albums_title_trgm on albums using gin (title gin_trgm_ops);
create index albums_artist_idx on albums (artist_id);

-- ---------- Songs --------------------------------------------------
create table songs (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  artist_id uuid not null references artists(id) on delete cascade,
  album_id uuid references albums(id) on delete set null,
  genre_id uuid references genres(id),
  duration_sec integer not null,
  audio_url_128 text,
  audio_url_320 text,
  audio_url_flac text,
  cover_url text,
  lyrics text,
  play_count bigint not null default 0,
  downloadable boolean not null default true,
  status text not null default 'published' check (status in ('pending', 'published', 'rejected')),
  uploaded_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
create index songs_title_trgm on songs using gin (title gin_trgm_ops);
create index songs_artist_idx on songs (artist_id);
create index songs_album_idx on songs (album_id);
create index songs_genre_idx on songs (genre_id);

-- ---------- Playlists --------------------------------------------------
create table playlists (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  cover_url text,
  owner_id uuid not null references profiles(id) on delete cascade,
  is_public boolean not null default true,
  is_collaborative boolean not null default false,
  created_at timestamptz not null default now()
);
create index playlists_owner_idx on playlists (owner_id);

create table playlist_songs (
  playlist_id uuid not null references playlists(id) on delete cascade,
  song_id uuid not null references songs(id) on delete cascade,
  position integer not null default 0,
  added_by uuid references profiles(id),
  added_at timestamptz not null default now(),
  primary key (playlist_id, song_id)
);

-- ---------- Downloads --------------------------------------------------
create table downloads (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  song_id uuid not null references songs(id) on delete cascade,
  quality text not null check (quality in ('128', '320', 'flac')),
  downloaded_at timestamptz not null default now(),
  unique (user_id, song_id, quality)
);

-- ---------- Likes (songs, albums, artists, playlists) ------------------
create table likes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  target_type text not null check (target_type in ('song', 'album', 'artist', 'playlist')),
  target_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id)
);
create index likes_user_idx on likes (user_id, target_type);

-- ---------- Listening history --------------------------------------------------
create table listening_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  song_id uuid not null references songs(id) on delete cascade,
  played_at timestamptz not null default now()
);
create index history_user_idx on listening_history (user_id, played_at desc);

-- ---------- Notifications --------------------------------------------------
create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null check (type in ('new_release', 'download_complete', 'playlist_update', 'artist_update')),
  title text not null,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on notifications (user_id, read);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table profiles enable row level security;
alter table songs enable row level security;
alter table albums enable row level security;
alter table artists enable row level security;
alter table playlists enable row level security;
alter table playlist_songs enable row level security;
alter table downloads enable row level security;
alter table likes enable row level security;
alter table listening_history enable row level security;
alter table notifications enable row level security;

-- Catalog data (songs/albums/artists) is publicly readable.
create policy "public read songs" on songs for select using (status = 'published');
create policy "public read albums" on albums for select using (true);
create policy "public read artists" on artists for select using (true);
create policy "artists/admins insert artists" on artists for insert
  with check (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('artist', 'admin'))
  );

-- Only admins/artists can write catalog rows (checked via profiles.role).
create policy "artists/admins insert songs" on songs for insert
  with check (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('artist', 'admin'))
  );
create policy "owner or admin update songs" on songs for update
  using (
    uploaded_by = auth.uid()
    or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Users manage their own profile.
create policy "read own profile" on profiles for select using (auth.uid() = id);
create policy "update own profile" on profiles for update using (auth.uid() = id);

-- Playlists: public ones readable by anyone; private ones only by owner.
create policy "read public or own playlists" on playlists for select
  using (is_public or owner_id = auth.uid());
create policy "manage own playlists" on playlists for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "playlist songs follow playlist" on playlist_songs for all
  using (
    exists (
      select 1 from playlists pl
      where pl.id = playlist_songs.playlist_id
        and (pl.owner_id = auth.uid() or pl.is_collaborative)
    )
  );

-- Downloads, likes, history, notifications are private to each user.
create policy "own downloads" on downloads for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own likes" on likes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own history" on listening_history for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own notifications" on notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ============================================================
-- Storage policies
-- Create the 'audio' and 'artwork' buckets in Supabase Storage first
-- (dashboard -> Storage -> New bucket). These policies then govern who
-- can read/write objects in them.
-- ============================================================
create policy "public read audio" on storage.objects for select using (bucket_id = 'audio');
create policy "public read artwork" on storage.objects for select using (bucket_id = 'artwork');

create policy "artists/admins upload audio" on storage.objects for insert
  with check (
    bucket_id = 'audio'
    and exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('artist', 'admin'))
  );
create policy "artists/admins upload artwork" on storage.objects for insert
  with check (
    bucket_id = 'artwork'
    and exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('artist', 'admin'))
  );

-- ============================================================
-- Auto-create a profile row on signup
-- ============================================================
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
