# Auralis

A modern, dark-themed music streaming and downloading platform — original
branding and UI, inspired by the *category* of product (Spotify-style
streaming) but with its own name, mark, palette, and typography.

## Brand identity

- **Name:** Auralis
- **Logo concept:** concentric "groove rings" (echoing vinyl grooves / sound
  waves) with a solid coral center dot — see `src/components/Logo.tsx` and
  `public/favicon.svg`. Fully original, no third-party marks.
- **Color palette:** `--color-void #0b0c10` (background), `--color-surface
  #14161d`, `--color-accent #7c5cfc` (electric violet, primary), `--color-
  accent-2 #ff6b4a` (warm coral, used for likes/equalizer), warm off-white
  text `#f5f3ef`. Defined in `src/app/globals.css`.
- **Typography:** display headings in *Fraunces* (a warm, characterful
  serif) paired with *Inter* for UI/body text, and *JetBrains Mono* for
  numeric/tabular bits (durations, stats).
- **Signature motif:** a rotating "groove ring" that appears around album
  art on hover and in the full-screen player — ties the whole UI back to
  the brand mark.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
Framer Motion · Zustand (player/downloads state) · Supabase (auth +
Postgres + storage) · a hand-rolled service worker for PWA/offline shell
caching (see `public/sw.js` — kept dependency-free rather than pulling in
next-pwa, which conflicts with Turbopack, the Next.js 16 default).

## What's implemented vs stubbed

This is a real, running Next.js app you can `npm run dev` right now and
click through end-to-end — but a project of this scope (20 feature
categories, admin CMS, full backend) is genuinely weeks of work. To give
you something honest and useful in one pass, here's the split:

**Fully working UI (client-side, using placeholder data in
`src/lib/mockData.ts`):**
Home, Search, Artist, Album, Playlist, Library, Login/Signup/Forgot
password (wired to real Supabase Auth calls), Admin dashboard shell, the
full player (play/pause/seek/queue/shuffle/repeat/volume/fullscreen/
lyrics), download flow with quality picker and simulated progress, PWA
manifest + installable icons, responsive layout + mobile bottom nav.

**Stubbed, with the real shape and TODOs pointing at what to wire up:**
API routes under `src/app/api/*` return placeholder JSON and contain
comments showing exactly which Supabase/Postgres query replaces the
stub. The database schema (`supabase/schema.sql`) is complete and
production-shaped, including Row Level Security policies — running it
against a Supabase project gives you real tables today, you just need to
point the API routes at them and swap `mockData.ts` for real fetches.

**Not built (flag for you before you deploy):** rate limiting middleware,
audio transcoding pipeline (128/320/FLAC renditions), real-time
notifications, and CI. These are infrastructure choices worth making
deliberately for your case rather than scaffolding blind.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in your Supabase project keys
```

1. Create a Supabase project, then in the SQL editor run
   `supabase/schema.sql` — this creates every table, index, and RLS
   policy described in the schema.
2. In Supabase Storage, create two buckets: `audio` and `artwork`.
3. In Supabase Auth settings, enable the Google provider if you want
   Google sign-in (already wired in `src/lib/supabase.ts`).
4. `npm run dev` and open http://localhost:3000.

## Deploying

Push to GitHub, import into Vercel, add the same env vars from
`.env.example` in the Vercel project settings, deploy. No other config
needed — `next.config.ts` already handles the PWA build step.

## Project structure

```
src/
  app/                 routes (App Router) — pages + API routes
    api/               REST endpoints (stubbed, see above)
    album/[id]/  artist/[id]/  playlist/[id]/
    login/ signup/ forgot-password/
    search/ library/ admin/
  components/          Sidebar, TopNav, PlayerBar, TrackCard, TrackRow,
                        DownloadModal, Equalizer, Logo, GlassCard, MobileNav
  lib/                 supabase.ts (auth client + helpers), mockData.ts,
                        utils.ts
  store/               usePlayerStore.ts, useDownloadsStore.ts (Zustand)
  types/                shared TypeScript types
supabase/
  schema.sql           full Postgres schema + RLS policies
```

## Extending this

- **Swap mock data for real data:** replace the imports from
  `@/lib/mockData` in the page files with `fetch('/api/...')` calls once
  those routes are backed by Postgres.
- **Real audio playback:** the player store tracks play/pause/seek state;
  wire an actual `<audio>` element (or Web Audio API) to it in
  `PlayerBar.tsx`, reading `queue`/`currentIndex`/`volume` from
  `usePlayerStore`.
- **Role-gating the admin route:** check `profiles.role === 'admin'` from
  the session (server component or middleware) before rendering
  `src/app/admin/page.tsx`.
- **File uploads:** done — the admin Upload tab (`src/app/admin/page.tsx` +
  `src/lib/admin.ts`) uploads the audio file to the `audio` Storage
  bucket, the cover to `artwork`, reads the audio duration in-browser,
  and inserts the row into `songs`, all through the Supabase client. See
  "Uploading your first track" below to get from a fresh Supabase
  project to actually uploading something.

## Uploading your first track

The Upload tab only shows up for accounts with the `artist` or `admin`
role — new signups default to `listener`. To promote yourself after
signing up once through the app:

```sql
update profiles set role = 'admin' where id = 'your-user-id-from-auth.users';
```

(Find your user id in Supabase Auth -> Users, or run
`select id, email from auth.users;` in the SQL editor.)

Then, still in Supabase:

1. **Storage -> New bucket** — create `audio` and `artwork` (Public is
   fine for the demo; scope this down for a real deployment). The
   storage policies in `schema.sql` apply by bucket name, so it doesn't
   matter whether you create the buckets before or after running the
   SQL file.
2. Log in to the app, go to **Admin -> Upload**, pick or create an
   artist, choose an audio file (and optionally a cover image), and hit
   **Upload track**. It'll show live status (uploading audio → uploading
   cover → saving track) and a success/error message.

The uploaded track lands in `songs` with `status = 'published'` — swap
that default to `'pending'` in `src/lib/admin.ts` if you want new
uploads to sit in a moderation queue first.

## A note on content

The `downloadable` / quality-picker features assume you have the rights
to distribute whatever audio you upload — your own recordings, licensed
catalog, or artists who've granted permission. Placeholder audio/artwork
is used throughout so the app is fully demoable without any real files.
