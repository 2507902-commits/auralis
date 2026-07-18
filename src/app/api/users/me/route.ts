import { NextResponse } from 'next/server';

/**
 * GET /api/users/me — current user's profile (from the `profiles` table,
 * keyed by the Supabase auth user id).
 * PATCH /api/users/me — update displayName, audioQuality, downloadQuality, etc.
 */
export async function GET() {
  // TODO: read the session from the request cookies (see @supabase/ssr),
  // then select the matching row from `profiles`.
  return NextResponse.json({ user: null });
}
