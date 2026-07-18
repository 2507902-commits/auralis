import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/songs?genre=&artistId=&limit=&offset=
 * List/browse songs with optional filters (paginated).
 *
 * POST /api/songs
 * Create a song (admin/artist only). Body: { title, artistId, albumId?, genreId?, audioUrl, coverUrl, durationSec }
 *
 * Wire this to Postgres (e.g. via `pg`/Prisma) or Supabase's server client
 * with the service-role key. Never expose the service-role key to the client.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const genre = searchParams.get('genre');
  const limit = Number(searchParams.get('limit') ?? 20);
  const offset = Number(searchParams.get('offset') ?? 0);

  // TODO: replace with a real query, e.g.:
  // const { data, error } = await supabaseAdmin
  //   .from('songs')
  //   .select('*, artist:artists(*), album:albums(*)')
  //   .eq(genre ? 'genre_id' : 'id', genre ?? undefined)
  //   .range(offset, offset + limit - 1);

  return NextResponse.json({ songs: [], genre, limit, offset });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  // TODO: validate `body` (e.g. with zod), check the caller's role is
  // 'artist' or 'admin' via the Supabase session, then insert into `songs`.
  return NextResponse.json({ received: body }, { status: 201 });
}
