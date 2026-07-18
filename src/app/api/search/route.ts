import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/search?q=&type=songs|artists|albums|playlists
 * Fast filtering across catalog types. In Postgres, back this with a
 * pg_trgm GIN index (or full-text search) on the searchable columns:
 *
 *   CREATE EXTENSION IF NOT EXISTS pg_trgm;
 *   CREATE INDEX songs_title_trgm ON songs USING gin (title gin_trgm_ops);
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim() ?? '';
  const type = searchParams.get('type') ?? 'all';

  if (!q) return NextResponse.json({ songs: [], artists: [], albums: [], playlists: [] });

  // TODO: run ILIKE / trigram-similarity queries per type against Postgres.
  return NextResponse.json({ query: q, type, songs: [], artists: [], albums: [], playlists: [] });
}
