import { NextRequest, NextResponse } from 'next/server';
import { getBoards, createBoard } from '@/lib/db';
import { Board, CreateBoardInput } from '@/lib/types';

export async function GET() {
  const boards = await getBoards();
  return NextResponse.json(boards);
}

export async function POST(request: NextRequest) {
  const body: CreateBoardInput = await request.json();
  if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
    return NextResponse.json({ error: 'Board name is required' }, { status: 400 });
  }

  const boards = await getBoards();
  let id = body.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'board';
  let uniqueId = id;
  let counter = 1;
  while (boards.some((b) => b.id === uniqueId)) {
    uniqueId = `${id}-${counter}`;
    counter++;
  }

  const board: Board = {
    id: uniqueId,
    name: body.name.trim(),
    createdAt: new Date().toISOString(),
  };

  await createBoard(board);
  return NextResponse.json(board, { status: 201 });
}
