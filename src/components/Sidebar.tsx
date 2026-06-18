'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Board } from '@/lib/types';

export default function Sidebar() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    fetch('/api/boards')
      .then((r) => r.json())
      .then(setBoards);
  }, []);

  async function createBoard() {
    if (!newName.trim()) return;
    const res = await fetch('/api/boards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() }),
    });
    if (res.ok) {
      const board = await res.json();
      setBoards((prev) => [...prev, board]);
      setNewName('');
      setShowNew(false);
      router.push(`/board/${board.id}`);
    }
  }

  async function deleteBoard(id: string) {
    await fetch(`/api/boards/${id}`, { method: 'DELETE' });
    setBoards((prev) => prev.filter((b) => b.id !== id));
    if (pathname === `/board/${id}`) {
      router.push('/');
    }
  }

  const isSettings = pathname === '/settings';

  return (
    <aside className="flex w-60 flex-col border-r border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
      <Link href="/" className="flex items-center gap-2 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <span className="text-lg">📋</span>
        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Table-Tasks</span>
      </Link>

      <nav className="flex-1 overflow-y-auto p-2">
        <div className="mb-2 px-2 text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
          Boards
        </div>
        {boards.length === 0 && (
          <p className="px-2 text-xs text-gray-400 dark:text-gray-500">No boards yet</p>
        )}
        {boards.map((board) => {
          const isActive = pathname === `/board/${board.id}`;
          return (
            <div
              key={board.id}
              className={`group mb-0.5 flex items-center rounded-lg px-2 py-1.5 text-sm transition-colors ${
                isActive
                  ? 'bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700/50'
              }`}
            >
              <Link href={`/board/${board.id}`} className="flex-1 truncate">
                {board.name}
              </Link>
              <button
                onClick={() => deleteBoard(board.id)}
                className="ml-1 hidden rounded p-0.5 text-gray-400 hover:bg-gray-300 hover:text-gray-600 group-hover:block dark:hover:bg-gray-600 dark:hover:text-gray-300"
                title="Delete board"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 dark:border-gray-700 p-2">
        <Link
          href="/settings"
          className={`mb-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
            isSettings
              ? 'bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100'
              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700/50'
          }`}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Settings
        </Link>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 p-2">
        {showNew ? (
          <form
            onSubmit={(e) => { e.preventDefault(); createBoard(); }}
            className="flex flex-col gap-2"
          >
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Board name..."
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-400"
            />
            <div className="flex gap-1">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => { setShowNew(false); setNewName(''); }}
                className="rounded-lg px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowNew(true)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700/50"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            New Board
          </button>
        )}
      </div>
    </aside>
  );
}
