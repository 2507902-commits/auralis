'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/Logo';
import { sendPasswordReset } from '@/lib/supabase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await sendPasswordReset(email);
    setLoading(false);
    setSent(true);
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center text-center">
      <div className="mb-8 flex justify-center"><Logo /></div>
      <h1 className="mb-1 font-[var(--font-display)] text-2xl font-semibold">Reset your password</h1>

      {sent ? (
        <p className="mt-4 text-sm text-[var(--color-text-muted)]">
          If an account exists for {email}, a reset link is on its way.
        </p>
      ) : (
        <>
          <p className="mb-8 text-sm text-[var(--color-text-muted)]">
            Enter your email and we&apos;ll send you a reset link.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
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
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-[var(--color-accent)] py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {loading ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        </>
      )}

      <p className="mt-8 text-sm text-[var(--color-text-muted)]">
        <Link href="/login" className="text-[var(--color-accent)] hover:underline">Back to log in</Link>
      </p>
    </div>
  );
}
