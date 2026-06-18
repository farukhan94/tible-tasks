import { NextRequest, NextResponse } from 'next/server';
import { getBoards, getTasks, updateTaskById, deleteTaskById } from '@/lib/db';
import { UpdateTaskInput } from '@/lib/types';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  const { id, taskId } = await params;
  const boards = await getBoards();
  const board = boards.find((b) => b.id === id);
  if (!board) {
    return NextResponse.json({ error: 'Board not found' }, { status: 404 });
  }

  const tasks = await getTasks(id);
  const task = tasks.find((t) => t.id === taskId);
  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  const body: UpdateTaskInput = await request.json();
  await updateTaskById(taskId, body);

  const updatedTask = { ...task, ...body, updatedAt: new Date().toISOString() };
  return NextResponse.json(updatedTask);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  const { id, taskId } = await params;
  const boards = await getBoards();
  const board = boards.find((b) => b.id === id);
  if (!board) {
    return NextResponse.json({ error: 'Board not found' }, { status: 404 });
  }

  const tasks = await getTasks(id);
  const task = tasks.find((t) => t.id === taskId);
  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  await deleteTaskById(taskId);
  return NextResponse.json({ success: true });
}
