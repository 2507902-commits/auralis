'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Logo } from '@/components/Logo';
import { signInWithEmail, signInWithGoogle } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signInWithEmail(email, password);
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      router.push('/');
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-8 flex justify-center"><Logo /></div>

        <h1 className="mb-1 text-center font-[var(--font-display)] text-2xl font-semibold">
          Welcome back
        </h1>
        <p className="mb-8 text-center text-sm text-[var(--color-text-muted)]">
          Log in to keep listening.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 outline-none focus:border-[var(--color-accent)]"
            />
          </label>

          {error && <p role="alert" className="text-sm text-[var(--color-accent-2)]">{error}</p>}

          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-accent)]">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[var(--color-accent)] py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {loading ? 'Logging in…' : 'Log in'}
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
          New to Auralis?{' '}
          <Link href="/signup" className="text-[var(--color-accent)] hover:underline">
            Sign up
          </Link>
        </p>
      </motion.div>
    </div>
  );
}