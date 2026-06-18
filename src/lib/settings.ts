import { TaskStatus, TaskPriority } from './types';

const DEFAULTS_KEY = 'table-tasks-defaults';
const THEME_KEY = 'table-tasks-theme';

export interface TaskDefaults {
  status: TaskStatus;
  priority: TaskPriority;
}

export function getTaskDefaults(): TaskDefaults {
  if (typeof window === 'undefined') return { status: 'todo', priority: 'medium' };
  try {
    const stored = localStorage.getItem(DEFAULTS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return { status: 'todo', priority: 'medium' };
}

export function setTaskDefaults(defaults: TaskDefaults): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DEFAULTS_KEY, JSON.stringify(defaults));
}

export type Theme = 'light' | 'dark';

export function getTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {}
  return 'light';
}

export function setTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(THEME_KEY, theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
}
