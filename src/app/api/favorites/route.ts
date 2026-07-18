import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/favorites — Body: { targetType: 'song'|'album'|'artist'|'playlist', targetId }
 * DELETE /api/favorites — same body, removes the like
 * GET /api/favorites?type= — list current user's likes of a given type
 */
export async function POST(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json({ liked: true, ...body });
}

export async function DELETE(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json({ liked: false, ...body });
}

export async function GET() {
  return NextResponse.json({ favorites: [] });
}
