import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
/** What the student picked. 'system' follows the device. */
type ThemeSetting = 'system' | Theme;

/** The script in index.html reads the same key, to set the theme before the first paint. */
const KEY = 'axiom-theme';
const device = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();

function readSetting(): ThemeSetting {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system';
  }
}

let setting = readSetting();

export const currentTheme = (): Theme => (setting === 'system' ? (device.matches ? 'dark' : 'light') : setting);

function apply() {
  document.documentElement.dataset.theme = currentTheme();
  listeners.forEach((listener) => listener());
}

/** Switches theme. Going back to what the device uses means following the device again. */
export function toggleTheme() {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
  setting = next === (device.matches ? 'dark' : 'light') ? 'system' : next;
  try {
    if (setting === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, setting);
  } catch {
    // Storage is blocked: the choice lasts until the page is closed
  }
  apply();
}

export function onThemeChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

device.addEventListener('change', apply);
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return;
  setting = readSetting();
  apply();
});
apply();

/** Anything drawn with INK needs this: use it as an effect dependency so the canvas redraws in the new colours. */
export const useTheme = () => useSyncExternalStore(onThemeChange, currentTheme);
