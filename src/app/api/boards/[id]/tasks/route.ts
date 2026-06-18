import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getBoards, getTasks, createTask } from '@/lib/db';
import { Task, CreateTaskInput } from '@/lib/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const boards = await getBoards();
  const board = boards.find((b) => b.id === id);
  if (!board) {
    return NextResponse.json({ error: 'Board not found' }, { status: 404 });
  }

  const tasks = await getTasks(id);
  return NextResponse.json(tasks);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const boards = await getBoards();
  const board = boards.find((b) => b.id === id);
  if (!board) {
    return NextResponse.json({ error: 'Board not found' }, { status: 404 });
  }

  const body: CreateTaskInput = await request.json();
  if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
    return NextResponse.json({ error: 'Task title is required' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const task: Task = {
    id: crypto.randomUUID(),
    boardId: id,
    title: body.title.trim(),
    description: body.description ?? '',
    status: body.status ?? 'todo',
    priority: body.priority ?? 'medium',
    dueDate: body.dueDate ?? null,
    tags: body.tags ?? [],
    images: body.images ?? [],
    resolution: null,
    resolvedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  await createTask(task);
  return NextResponse.json(task, { status: 201 });
}
