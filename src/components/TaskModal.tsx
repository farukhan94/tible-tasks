'use client';

import { useState, useEffect, useRef } from 'react';
import { Task, TaskStatus, TaskPriority, CreateTaskInput, UpdateTaskInput } from '@/lib/types';
import { getTaskDefaults } from '@/lib/settings';

type ModalMode = 'view' | 'create' | 'edit' | 'resolve';

interface Props {
  open: boolean;
  mode: ModalMode;
  onClose: () => void;
  onSave: (data: CreateTaskInput | UpdateTaskInput) => Promise<void>;
  task?: Task | null;
  onModeChange?: (mode: ModalMode) => void;
}

const priorityColors: Record<string, string> = {
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
  low: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
};

const statusLabels: Record<TaskStatus, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done',
};

const statusDots: Record<TaskStatus, string> = {
  'todo': 'bg-gray-400',
  'in-progress': 'bg-blue-500',
  'done': 'bg-green-500',
};

export default function TaskModal({ open, mode: initialMode, onClose, onSave, task, onModeChange }: Props) {
  const defaults = getTaskDefaults();
  const [mode, setMode] = useState<ModalMode>(initialMode);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaults.status);
  const [priority, setPriority] = useState<TaskPriority>(defaults.priority);
  const [dueDate, setDueDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [resolution, setResolution] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, open]);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority);
      setDueDate(task.dueDate ?? '');
      setTagsInput(task.tags.join(', '));
      setImages(task.images ?? []);
      setResolution('');
    } else if (mode === 'create') {
      const d = getTaskDefaults();
      setTitle('');
      setDescription('');
      setStatus(d.status);
      setPriority(d.priority);
      setDueDate('');
      setTagsInput('');
      setImages([]);
      setResolution('');
    }
  }, [task, mode, open]);

  function switchMode(newMode: ModalMode) {
    setMode(newMode);
    onModeChange?.(newMode);
  }

  async function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be under 5MB');
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, filename: file.name }),
      });

      if (!res.ok) throw new Error('Upload failed');
      const { url } = await res.json();
      setImages((prev) => [...prev, url]);
    } catch (err) {
      alert('Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((u) => u !== url));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
      await onSave({
        title: title.trim(),
        description,
        status,
        priority,
        dueDate: dueDate || null,
        tags,
        images,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  async function handleResolve() {
    setSaving(true);
    try {
      await onSave({
        status: 'done',
        resolution: resolution || null,
        resolvedAt: new Date().toISOString(),
        images,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  const isFormMode = mode === 'create' || mode === 'edit' || mode === 'resolve';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="mx-4 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800 dark:border dark:border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {mode === 'create' ? 'New Task' :
             mode === 'edit' ? 'Edit Task' :
             mode === 'resolve' ? 'Resolve Task' : 'Task'}
          </h2>
          <div className="flex items-center gap-1">
            {mode === 'view' && task && task.status !== 'done' && (
              <>
                <button
                  onClick={() => switchMode('edit')}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => switchMode('resolve')}
                  className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                >
                  Resolve
                </button>
              </>
            )}
            <button onClick={onClose} className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* ── View Mode ── */}
        {mode === 'view' && task && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${priorityColors[task.priority]}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${priority === 'urgent' ? 'bg-red-500' : priority === 'high' ? 'bg-orange-500' : priority === 'medium' ? 'bg-blue-500' : 'bg-gray-400'}`} />
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                <span className={`h-1.5 w-1.5 rounded-full ${statusDots[task.status]}`} />
                {statusLabels[task.status]}
              </span>
              {task.dueDate && (
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                  Due {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              )}
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{task.title}</h3>
              {task.description && (
                <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-400">{task.description}</p>
              )}
            </div>

            {task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {task.tags.map((tag) => (
                  <span key={tag} className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {task.images.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">Attachments ({task.images.length})</p>
                <div className="flex flex-wrap gap-2">
                  {task.images.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                      className="group relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-600">
                      <img src={url} alt={`Attachment ${i + 1}`} className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {task.resolution && task.resolvedAt && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium text-green-700 dark:text-green-300">✅ Resolved</span>
                  <span className="text-xs text-green-500 dark:text-green-400">
                    {new Date(task.resolvedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-sm text-green-700 dark:text-green-300">{task.resolution}</p>
              </div>
            )}
          </div>
        )}

        {/* ── Create / Edit Form ── */}
        {(mode === 'create' || mode === 'edit') && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Title *</label>
              <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details..." rows={3}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Tags (comma-separated)</label>
              <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. work, urgent, design"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" />
            </div>

            <ImageUploadSection
              images={images}
              uploading={uploading}
              fileInputRef={fileInputRef}
              onFilePick={handleFilePick}
              onRemove={removeImage}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => mode === 'edit' && task ? switchMode('view') : onClose()}
                className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700">
                Cancel
              </button>
              <button type="submit" disabled={saving || !title.trim()}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-600 dark:hover:bg-gray-500">
                {saving ? 'Saving...' : mode === 'edit' ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        )}

        {/* ── Resolve Form ── */}
        {mode === 'resolve' && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Describe what was done to resolve this task and add any relevant screenshots.
            </p>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Resolution Notes</label>
              <textarea autoFocus value={resolution} onChange={(e) => setResolution(e.target.value)}
                placeholder="Describe the fix or resolution..."
                rows={4}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" />
            </div>

            <ImageUploadSection
              images={images}
              uploading={uploading}
              fileInputRef={fileInputRef}
              onFilePick={handleFilePick}
              onRemove={removeImage}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => task ? switchMode('view') : onClose()}
                className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700">
                Cancel
              </button>
              <button onClick={handleResolve} disabled={saving}
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">
                {saving ? 'Saving...' : 'Resolve & Mark Done'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Shared image upload section ── */
function ImageUploadSection({
  images, uploading, fileInputRef, onFilePick, onRemove,
}: {
  images: string[];
  uploading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFilePick: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (url: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">Screenshots / Images</label>
      <div className="flex flex-wrap gap-2">
        {images.map((url, i) => (
          <div key={i} className="group relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-600">
            <img src={url} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
            <button type="button" onClick={() => onRemove(url)}
              className="absolute right-0.5 top-0.5 hidden rounded-full bg-black/60 p-0.5 text-white group-hover:block"
              title="Remove">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
        <label className={`flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 transition-colors hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500 ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
          {uploading ? (
            <span className="text-xs text-gray-400">Uploading...</span>
          ) : (
            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" onChange={onFilePick} className="hidden" />
        </label>
      </div>
      <p className="mt-1 text-[10px] text-gray-400">Max 5MB per image. Uploaded immediately.</p>
    </div>
  );
}
