import { NextRequest, NextResponse } from 'next/server';

interface Params { params: Promise<{ id: string }> }

/** GET /api/songs/:id — single track detail */
export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  // TODO: fetch from `songs` joined with `artists`/`albums`/`genres`.
  return NextResponse.json({ id, title: null }, { status: 200 });
}

/** PATCH /api/songs/:id — edit (admin/owning artist only) */
export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  return NextResponse.json({ id, updated: body });
}

/** DELETE /api/songs/:id — remove (admin only) */
export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  return NextResponse.json({ id, deleted: true });
}
