import { firestore } from './firebase';
import { Board, Task, UpdateTaskInput } from './types';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase-admin/firestore';

const db = () => {
  const fs = firestore();
  return {
    boardsCol: fs.collection('boards'),
    tasksCol: fs.collection('tasks'),
  };
};

function toBoard(doc: QueryDocumentSnapshot<DocumentData>): Board {
  return doc.data() as Board;
}

function toTask(doc: QueryDocumentSnapshot<DocumentData>): Task {
  return doc.data() as Task;
}

export async function getBoards(): Promise<Board[]> {
  const { boardsCol } = db();
  const snapshot = await boardsCol.orderBy('createdAt', 'asc').get();
  return snapshot.docs.map(toBoard);
}

export async function createBoard(board: Board): Promise<void> {
  const { boardsCol } = db();
  await boardsCol.doc(board.id).set(board);
}

export async function updateBoardName(id: string, name: string): Promise<void> {
  const { boardsCol } = db();
  await boardsCol.doc(id).update({ name });
}

export async function deleteBoardById(id: string): Promise<void> {
  const { boardsCol, tasksCol } = db();
  const fs = firestore();
  await boardsCol.doc(id).delete();
  const tasksSnapshot = await tasksCol.where('boardId', '==', id).get();
  const batch = fs.batch();
  tasksSnapshot.docs.forEach((d: QueryDocumentSnapshot<DocumentData>) => batch.delete(d.ref));
  await batch.commit();
}

export async function getTasks(boardId: string): Promise<Task[]> {
  const { tasksCol } = db();
  const snapshot = await tasksCol
    .where('boardId', '==', boardId)
    .orderBy('createdAt', 'asc')
    .get();
  return snapshot.docs.map(toTask);
}

export async function createTask(task: Task): Promise<void> {
  const { tasksCol } = db();
  await tasksCol.doc(task.id).set(task);
}

export async function updateTaskById(taskId: string, data: UpdateTaskInput): Promise<void> {
  const { tasksCol } = db();
  await tasksCol.doc(taskId).update({
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteTaskById(taskId: string): Promise<void> {
  const { tasksCol } = db();
  await tasksCol.doc(taskId).delete();
}
