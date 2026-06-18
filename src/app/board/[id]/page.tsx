'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Task, TaskStatus, CreateTaskInput, UpdateTaskInput } from '@/lib/types';
import KanbanColumn from '@/components/KanbanColumn';
import TaskModal from '@/components/TaskModal';
import EmptyState from '@/components/EmptyState';

type ModalMode = 'create' | 'view' | 'edit' | 'resolve';

export default function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [boardName, setBoardName] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    const res = await fetch(`/api/boards/${id}/tasks`);
    if (res.status === 404) {
      setError('Board not found');
      setLoading(false);
      return;
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || 'Failed to load tasks');
      setLoading(false);
      return;
    }
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetch('/api/boards')
      .then((r) => r.json())
      .then((boards) => {
        const board = boards.find((b: { id: string }) => b.id === id);
        if (board) setBoardName(board.name);
      });
    fetchTasks();
  }, [id, fetchTasks]);

  async function handleSave(data: CreateTaskInput | UpdateTaskInput) {
    if (selectedTask) {
      await fetch(`/api/boards/${id}/tasks/${selectedTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } else {
      await fetch(`/api/boards/${id}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    }
    fetchTasks();
  }

  async function handleDrop(taskId: string, newStatus: TaskStatus) {
    await fetch(`/api/boards/${id}/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchTasks();
  }

  async function handleDelete(task: Task) {
    await fetch(`/api/boards/${id}/tasks/${task.id}`, { method: 'DELETE' });
    fetchTasks();
  }

  function openNewTask() {
    setSelectedTask(null);
    setModalMode('create');
    setModalOpen(true);
  }

  function openTask(task: Task) {
    setSelectedTask(task);
    setModalMode('view');
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setSelectedTask(null);
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <EmptyState title={error} description="" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-gray-400 dark:text-gray-500">Loading...</p>
      </div>
    );
  }

  const columns: TaskStatus[] = ['todo', 'in-progress', 'done'];
  const tasksByStatus = (status: TaskStatus) =>
    tasks.filter((t) => t.status === status).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{boardName || id}</h1>
        <button
          onClick={openNewTask}
          className="flex items-center gap-1.5 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      </div>

      <div className="flex flex-1 gap-4 overflow-auto p-6">
        {tasks.length === 0 ? (
          <EmptyState
            title="No tasks yet"
            description="Add your first task to get started."
            action={{ label: 'New Task', onClick: openNewTask }}
          />
        ) : (
          columns.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={tasksByStatus(status)}
              onEdit={openTask}
              onDelete={handleDelete}
              onDrop={handleDrop}
            />
          ))
        )}
      </div>

      <TaskModal
        open={modalOpen}
        mode={modalMode}
        task={selectedTask}
        onClose={closeModal}
        onSave={handleSave}
        onModeChange={setModalMode}
      />
    </div>
  );
}
