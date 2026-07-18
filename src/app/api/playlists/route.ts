import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/playlists?owner=me — list playlists
 * POST /api/playlists — create { title, description?, isPublic, isCollaborative }
 */
export async function GET() {
  return NextResponse.json({ playlists: [] });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json({ ...body, id: crypto.randomUUID() }, { status: 201 });
}
