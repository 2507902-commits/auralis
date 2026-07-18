import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/downloads
 * Body: { songId, quality: '128' | '320' | 'flac' }
 * Records a download entry and returns a short-lived signed URL to the
 * file in storage (Supabase Storage / S3). Enforce quality entitlements
 * here (e.g. FLAC gated to a paid tier) before issuing the URL.
 *
 * GET /api/downloads
 * List the current user's offline library (joins `downloads` -> `songs`).
 */
export async function POST(req: NextRequest) {
  const { songId, quality } = await req.json();
  if (!songId || !quality) {
    return NextResponse.json({ error: 'songId and quality are required' }, { status: 400 });
  }
  // TODO: auth check, entitlement check, insert into `downloads`,
  // then return a signed URL, e.g.:
  // const { data } = await supabaseAdmin.storage.from('audio').createSignedUrl(path, 60);
  return NextResponse.json({ songId, quality, url: null, status: 'queued' }, { status: 202 });
}

export async function GET() {
  // TODO: return rows from `downloads` for the authenticated user.
  return NextResponse.json({ downloads: [] });
}
