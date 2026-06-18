'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Board } from '@/lib/types';
import { useTheme } from '@/components/ThemeProvider';
import { getTaskDefaults, setTaskDefaults, TaskDefaults } from '@/lib/settings';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [defaults, setDefaultsState] = useState<TaskDefaults>({ status: 'todo', priority: 'medium' });
  const [boards, setBoards] = useState<Board[]>([]);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const router = useRouter();

  useEffect(() => {
    setDefaultsState(getTaskDefaults());
    fetch('/api/boards').then((r) => r.json()).then(setBoards);
  }, []);

  function handleDefaultsChange(field: keyof TaskDefaults, value: string) {
    const updated = { ...defaults, [field]: value };
    setDefaultsState(updated);
    setTaskDefaults(updated);
  }

  async function deleteBoard(id: string) {
    await fetch(`/api/boards/${id}`, { method: 'DELETE' });
    setBoards((prev) => prev.filter((b) => b.id !== id));
  }

  function startRename(board: Board) {
    setRenamingId(board.id);
    setRenameValue(board.name);
  }

  async function submitRename(id: string) {
    if (!renameValue.trim()) return;
    const res = await fetch(`/api/boards/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: renameValue.trim() }),
    });
    if (res.ok) {
      const updated = await res.json();
      setBoards((prev) => prev.map((b) => (b.id === id ? updated : b)));
    }
    setRenamingId(null);
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-8 text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-gray-200">Theme</h2>
        <div className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <span className="text-sm text-gray-700 dark:text-gray-300">Dark Mode</span>
          <button
            onClick={toggleTheme}
            className={`relative h-6 w-11 rounded-full transition-colors ${theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'}`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${theme === 'dark' ? 'translate-x-5' : ''}`}
            />
          </button>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-gray-200">Default Task Settings</h2>
        <div className="flex flex-col gap-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-700 dark:text-gray-300">Default Status</label>
            <select
              value={defaults.status}
              onChange={(e) => handleDefaultsChange('status', e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100 outline-none"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-700 dark:text-gray-300">Default Priority</label>
            <select
              value={defaults.priority}
              onChange={(e) => handleDefaultsChange('priority', e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100 outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-gray-200">Boards</h2>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          {boards.length === 0 && (
            <p className="p-4 text-sm text-gray-400">No boards created yet.</p>
          )}
          {boards.map((board) => (
            <div
              key={board.id}
              className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 px-4 py-3 last:border-b-0"
            >
              {renamingId === board.id ? (
                <form
                  onSubmit={(e) => { e.preventDefault(); submitRename(board.id); }}
                  className="flex items-center gap-2"
                >
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-2 py-1 text-sm text-gray-900 dark:text-gray-100 outline-none"
                  />
                  <button type="submit" className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Save</button>
                  <button type="button" onClick={() => setRenamingId(null)} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
                </form>
              ) : (
                <span className="text-sm text-gray-700 dark:text-gray-300">{board.name}</span>
              )}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => startRename(board)}
                  className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  Rename
                </button>
                <button
                  onClick={() => deleteBoard(board.id)}
                  className="text-xs text-red-400 hover:text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-gray-200">About</h2>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            <strong>Table-Tasks</strong> — v0.1.0
          </p>
          <p className="mt-1 text-xs text-gray-400">
            A simple, Notion-like task manager. Stores data in Firebase Firestore.
          </p>
        </div>
      </section>
    </div>
  );
}
