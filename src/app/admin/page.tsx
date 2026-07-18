'use client';

import { useEffect, useState } from 'react';
import { Upload, Users, BarChart3, ShieldAlert, Music, Plus, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { GlassCard } from '@/components/GlassCard';
import { artists as demoArtists, tracks as demoTracks } from '@/lib/mockData';
import { getCurrentRole, listArtists, createArtist, uploadTrack, type AdminArtist } from '@/lib/admin';
import Link from 'next/link';

const sections = ['Overview', 'Upload', 'Users', 'Moderation'] as const;

/**
 * Admin dashboard. Gated by role: only signed-in users with role
 * 'artist' or 'admin' in the `profiles` table can see the upload tools.
 * The same rule is enforced server-side by RLS (supabase/schema.sql), so
 * this check is a UX convenience, not the real security boundary.
 */
export default function AdminPage() {
  const [section, setSection] = useState<(typeof sections)[number]>('Overview');
  const [role, setRole] = useState<'listener' | 'artist' | 'admin' | null | 'loading'>('loading');

  useEffect(() => {
    getCurrentRole().then(setRole);
  }, []);

  if (role === 'loading') {
    return <p className="text-sm text-[var(--color-text-muted)]">Checking access…</p>;
  }

  if (role === null || role === 'listener') {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <ShieldAlert size={32} className="mx-auto mb-4 text-[var(--color-accent-2)]" />
        <h1 className="mb-2 font-[var(--font-display)] text-2xl font-semibold">Admin access required</h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          {role === null
            ? 'Log in with an artist or admin account to upload music.'
            : 'Your account doesn\u2019t have artist or admin permissions yet. Ask an admin to update your role in the profiles table.'}
        </p>
        {role === null && (
          <Link href="/login" className="mt-6 inline-block rounded-full bg-[var(--color-accent)] px-6 py-2.5 text-sm font-semibold text-white">
            Log in
          </Link>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 font-[var(--font-display)] text-3xl font-semibold">Admin Dashboard</h1>

      <div className="mb-8 flex gap-2 overflow-x-auto rail-scroll">
        {sections.map((s) => (
          <button
            key={s}
            onClick={() => setSection(s)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
              section === s ? 'bg-[var(--color-accent)] text-white' : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {section === 'Overview' && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard icon={Music} label="Total tracks" value={demoTracks.length.toString()} />
          <StatCard icon={Users} label="Artists" value={demoArtists.length.toString()} />
          <StatCard icon={BarChart3} label="Streams (30d)" value="1.2M" />
          <StatCard icon={ShieldAlert} label="Pending review" value="3" />
          <p className="col-span-2 text-xs text-[var(--color-text-muted)] md:col-span-4">
            These numbers are placeholders from demo data. Once songs are uploaded for real,
            point this at <code>select count(*) from songs</code> / <code>artists</code> / etc.
          </p>
        </div>
      )}

      {section === 'Upload' && <UploadForm />}

      {section === 'Users' && (
        <GlassCard>
          <p className="text-sm text-[var(--color-text-muted)]">
            User management table goes here — list users from the <code>profiles</code> table,
            with role toggles (listener / artist / admin) and suspend actions, wired to
            <code> PATCH /api/admin/users/:id</code>.
          </p>
        </GlassCard>
      )}

      {section === 'Moderation' && (
        <GlassCard>
          <p className="text-sm text-[var(--color-text-muted)]">
            Queue of user-submitted uploads awaiting approval, sourced from songs where
            <code> status = &apos;pending&apos;</code>. Approve/reject actions update the
            track&apos;s status and notify the uploader.
          </p>
        </GlassCard>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Music; label: string; value: string }) {
  return (
    <GlassCard className="flex flex-col gap-2">
      <Icon size={18} className="text-[var(--color-accent)]" />
      <span className="text-2xl font-semibold">{value}</span>
      <span className="text-xs text-[var(--color-text-muted)]">{label}</span>
    </GlassCard>
  );
}

type Status = { kind: 'idle' } | { kind: 'busy'; stage: string } | { kind: 'success' } | { kind: 'error'; message: string };

function UploadForm() {
  const [artistsList, setArtistsList] = useState<AdminArtist[]>([]);
  const [artistId, setArtistId] = useState('');
  const [newArtistMode, setNewArtistMode] = useState(false);
  const [newArtistName, setNewArtistName] = useState('');

  const [title, setTitle] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  useEffect(() => {
    listArtists()
      .then((list) => {
        setArtistsList(list);
        if (list.length > 0) setArtistId(list[0].id);
      })
      .catch(() => setArtistsList([]));
  }, []);

  const handleCreateArtist = async () => {
    if (!newArtistName.trim()) return;
    try {
      const created = await createArtist(newArtistName.trim());
      setArtistsList((list) => [...list, created]);
      setArtistId(created.id);
      setNewArtistName('');
      setNewArtistMode(false);
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Could not create artist.' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile) {
      setStatus({ kind: 'error', message: 'Choose an audio file first.' });
      return;
    }
    if (!artistId) {
      setStatus({ kind: 'error', message: 'Choose or create an artist first.' });
      return;
    }
    try {
      await uploadTrack({
        title,
        artistId,
        audioFile,
        coverFile,
        onProgress: (stage) => setStatus({ kind: 'busy', stage }),
      });
      setStatus({ kind: 'success' });
      setTitle('');
      setAudioFile(null);
      setCoverFile(null);
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Upload failed.' });
    }
  };

  const busy = status.kind === 'busy';

  return (
    <GlassCard className="max-w-lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Track title
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
          />
        </label>

        <div className="flex flex-col gap-1 text-sm">
          Artist
          {!newArtistMode ? (
            <div className="flex gap-2">
              <select
                value={artistId}
                onChange={(e) => setArtistId(e.target.value)}
                className="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
              >
                {artistsList.length === 0 && <option value="">No artists yet</option>}
                {artistsList.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setNewArtistMode(true)}
                className="flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 text-xs font-medium hover:bg-[var(--color-surface-2)]"
              >
                <Plus size={14} /> New
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                autoFocus
                placeholder="Artist name"
                value={newArtistName}
                onChange={(e) => setNewArtistName(e.target.value)}
                className="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
              />
              <button
                type="button"
                onClick={handleCreateArtist}
                className="rounded-lg bg-[var(--color-accent)] px-3 text-xs font-semibold text-white"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setNewArtistMode(false)}
                className="rounded-lg border border-[var(--color-border)] px-3 text-xs text-[var(--color-text-muted)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <FilePicker
          label="Audio file (mp3, wav, flac…)"
          accept="audio/*"
          file={audioFile}
          onChange={setAudioFile}
        />
        <FilePicker
          label="Cover artwork (optional)"
          accept="image/*"
          file={coverFile}
          onChange={setCoverFile}
        />

        <button
          type="submit"
          disabled={busy}
          className="flex items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {busy && <Loader2 size={16} className="animate-spin" />}
          {busy ? status.stage : 'Upload track'}
        </button>

        {status.kind === 'success' && (
          <p className="flex items-center gap-2 text-sm text-[var(--color-accent)]">
            <CheckCircle2 size={16} /> Uploaded and published.
          </p>
        )}
        {status.kind === 'error' && (
          <p className="flex items-center gap-2 text-sm text-[var(--color-accent-2)]">
            <XCircle size={16} /> {status.message}
          </p>
        )}
      </form>
    </GlassCard>
  );
}

function FilePicker({
  label, accept, file, onChange,
}: { label: string; accept: string; file: File | null; onChange: (f: File | null) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      <div className="relative flex items-center gap-2 rounded-lg border border-dashed border-[var(--color-border)] px-3 py-4 text-[var(--color-text-muted)] hover:border-[var(--color-accent)]">
        <Upload size={16} className="shrink-0" />
        <span className="truncate">{file ? file.name : 'Click to choose a file'}</span>
        <input
          type="file"
          accept={accept}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />
      </div>
    </label>
  );
}
