'use client';

import { Task } from '@/lib/types';

const priorityBorderLight: Record<string, string> = {
  urgent: 'border-l-red-500',
  high: 'border-l-orange-400',
  medium: 'border-l-blue-400',
  low: 'border-l-gray-300',
};

const priorityBgLight: Record<string, string> = {
  urgent: 'bg-red-50 dark:bg-red-950/30',
  high: 'bg-orange-50 dark:bg-orange-950/30',
  medium: 'bg-blue-50 dark:bg-blue-950/30',
  low: 'bg-gray-50 dark:bg-gray-800/50',
};

const priorityLabels: Record<string, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const chipColors: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
  low: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
};

export default function TaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date() && task.status !== 'done';
  const hasImages = task.images && task.images.length > 0;
  const isResolved = task.status === 'done' && task.resolution;

  return (
    <div
      className={`group cursor-pointer rounded-lg border border-gray-200 border-l-4 bg-white p-3 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800/80 ${priorityBorderLight[task.priority] || 'border-l-gray-300'} ${priorityBgLight[task.priority]}`}
      onClick={() => onEdit(task)}
    >
      <div className="mb-1 flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {isResolved && <span className="shrink-0 text-xs">✅</span>}
          <h4 className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {task.title}
          </h4>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(task); }}
          className="hidden shrink-0 rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 group-hover:block dark:hover:bg-gray-700 dark:hover:text-gray-300"
          title="Delete task"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {task.description && (
        <p className="mb-2 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${chipColors[task.priority]}`}>
          {priorityLabels[task.priority]}
        </span>
        {task.tags.map((tag) => (
          <span key={tag}
            className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600 dark:bg-gray-700 dark:text-gray-400"
          >{tag}</span>
        ))}
        {hasImages && (
          <span className="text-[10px] text-gray-400" title={`${task.images.length} image(s)`}>
            📷 {task.images.length}
          </span>
        )}
        {dueDate && (
          <span className={`ml-auto text-[10px] ${isOverdue ? 'font-medium text-red-600 dark:text-red-400' : 'text-gray-400 dark:text-gray-500'}`}>
            {dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            {isOverdue && ' ⚠️'}
          </span>
        )}
      </div>
    </div>
  );
}
