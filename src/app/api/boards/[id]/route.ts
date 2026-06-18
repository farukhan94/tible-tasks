import { NextRequest, NextResponse } from 'next/server';
import { getBoards, updateBoardName, deleteBoardById } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const boards = await getBoards();
  const board = boards.find((b) => b.id === id);
  if (!board) {
    return NextResponse.json({ error: 'Board not found' }, { status: 404 });
  }

  const body = await request.json();
  if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
    return NextResponse.json({ error: 'Board name is required' }, { status: 400 });
  }

  await updateBoardName(id, body.name.trim());
  return NextResponse.json({ ...board, name: body.name.trim() });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const boards = await getBoards();
  const board = boards.find((b) => b.id === id);
  if (!board) {
    return NextResponse.json({ error: 'Board not found' }, { status: 404 });
  }

  await deleteBoardById(id);
  return NextResponse.json({ success: true });
}
