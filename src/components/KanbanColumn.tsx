'use client';

import { Task, TaskStatus } from '@/lib/types';
import TaskCard from './TaskCard';

const statusLabels: Record<TaskStatus, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done',
};

const statusColors: Record<TaskStatus, string> = {
  'todo': 'bg-gray-100 dark:bg-gray-800/50',
  'in-progress': 'bg-blue-50 dark:bg-blue-950/20',
  'done': 'bg-green-50 dark:bg-green-950/20',
};

const headerColors: Record<TaskStatus, string> = {
  'todo': 'text-gray-700 dark:text-gray-300',
  'in-progress': 'text-blue-700 dark:text-blue-300',
  'done': 'text-green-700 dark:text-green-300',
};

export default function KanbanColumn({
  status,
  tasks,
  onEdit,
  onDelete,
  onDrop,
}: {
  status: TaskStatus;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onDrop: (taskId: string, newStatus: TaskStatus) => void;
}) {
  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.currentTarget.classList.add('bg-opacity-60', 'bg-gray-200', 'dark:bg-gray-700');
  }

  function handleDragLeave(e: React.DragEvent) {
    e.currentTarget.classList.remove('bg-opacity-60', 'bg-gray-200', 'dark:bg-gray-700');
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-opacity-60', 'bg-gray-200', 'dark:bg-gray-700');
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) onDrop(taskId, status);
  }

  return (
    <div
      className={`flex flex-1 flex-col rounded-xl ${statusColors[status]} p-3`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className={`mb-3 flex items-center justify-between px-1 ${headerColors[status]}`}>
        <h3 className="text-xs font-semibold uppercase tracking-wider">
          {statusLabels[status]}
        </h3>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-gray-500 shadow-sm dark:bg-gray-700 dark:text-gray-400">
          {tasks.length}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {tasks.length === 0 && (
          <p className="py-8 text-center text-xs text-gray-400 dark:text-gray-500">Drop tasks here</p>
        )}
        {tasks.map((task) => (
          <div
            key={task.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('taskId', task.id);
            }}
          >
            <TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />
          </div>
        ))}
      </div>
    </div>
  );
}
