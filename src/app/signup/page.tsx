'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/Logo';
import { signUpWithEmail, signInWithGoogle } from '@/lib/supabase';

export default function SignupPage() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signUpWithEmail(email, password, displayName);
    setLoading(false);
    if (error) setError(error.message);
    else setSuccess(true);
  };

  if (success) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col items-center justify-center text-center">
        <Logo />
        <h1 className="mt-8 font-[var(--font-display)] text-2xl font-semibold">Check your inbox</h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          We sent a confirmation link to {email}. Confirm your email to finish creating your account.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center">
      <div className="mb-8 flex justify-center"><Logo /></div>
      <h1 className="mb-1 text-center font-[var(--font-display)] text-2xl font-semibold">Create your account</h1>
      <p className="mb-8 text-center text-sm text-[var(--color-text-muted)]">Free forever. Upgrade any time.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Display name
          <input
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Password
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
          />
        </label>

        {error && <p role="alert" className="text-sm text-[var(--color-accent-2)]">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[var(--color-accent)] py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {loading ? 'Creating account…' : 'Sign up'}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-[var(--color-text-faint)]">
        <div className="h-px flex-1 bg-[var(--color-border)]" /> or <div className="h-px flex-1 bg-[var(--color-border)]" />
      </div>

      <button
        onClick={() => signInWithGoogle()}
        className="w-full rounded-full border border-[var(--color-border)] py-2.5 text-sm font-medium hover:bg-[var(--color-surface-2)]"
      >
        Continue with Google
      </button>

      <p className="mt-8 text-center text-sm text-[var(--color-text-muted)]">
        Already have an account?{' '}
        <Link href="/login" className="text-[var(--color-accent)] hover:underline">Log in</Link>
      </p>
    </div>
  );
}
