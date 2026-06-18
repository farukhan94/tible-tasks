'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Board } from '@/lib/types';
import EmptyState from '@/components/EmptyState';

export default function Dashboard() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/boards')
      .then((r) => r.json())
      .then((data) => {
        setBoards(data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-gray-400 dark:text-gray-500">Loading...</p>
      </div>
    );
  }

  if (boards.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <EmptyState
          title="No boards yet"
          description="Create your first board to start organizing tasks."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="mb-8 text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {boards.map((board) => (
          <button
            key={board.id}
            onClick={() => router.push(`/board/${board.id}`)}
            className="group rounded-xl border border-gray-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-gray-700 dark:bg-gray-800/80"
          >
            <div className="mb-3 text-3xl">📋</div>
            <h2 className="text-lg font-semibold text-gray-900 group-hover:text-gray-700 dark:text-gray-100 dark:group-hover:text-gray-300">
              {board.name}
            </h2>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              Created {new Date(board.createdAt).toLocaleDateString()}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
