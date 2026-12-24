import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { open as dialogOpen, save as dialogSave } from '@tauri-apps/plugin-dialog';

const STORAGE_KEY = 'glancara.desktop.sessions.v1';

export const isTauri = () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export async function setWindowFullscreen(enabled) {
  if (isTauri()) {
    try {
      await getCurrentWindow().setFullscreen(Boolean(enabled));
      return Boolean(enabled);
    } catch {
      return false;
    }
  }
  try {
    if (enabled && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
      return true;
    }
    if (!enabled && document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
      return false;
    }
  } catch {
    return false;
  }
  return Boolean(enabled);
}

export async function isWindowFullscreen() {
  if (isTauri()) {
    try {
      return await getCurrentWindow().isFullscreen();
    } catch {
      return false;
    }
  }
  return Boolean(document.fullscreenElement);
}

export async function loadSessionLog() {
  if (isTauri()) {
    return invoke('load_session_log');
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function appendSessionLog(entry) {
  if (isTauri()) {
    return invoke('append_session_log', { entry });
  }
  const current = await loadSessionLog();
  const next = [entry, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export async function clearSessionLog() {
  if (isTauri()) {
    return invoke('clear_session_log');
  }
  localStorage.removeItem(STORAGE_KEY);
}

export async function pickLocalImage() {
  if (isTauri()) {
    const selected = await dialogOpen({
      multiple: false,
      filters: [{ name: 'Card Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
    });
    if (!selected || Array.isArray(selected)) return null;
    const bytes = await invoke('read_local_file_bytes', { path: selected });
    const name = selected.split(/[\\/]/).pop() || 'card';
    return { name, path: selected, bytes: new Uint8Array(bytes) };
  }
  return null;
}

export async function pickLocalJson() {
  if (isTauri()) {
    const selected = await dialogOpen({
      multiple: false,
      filters: [{ name: 'Receipt / Ledger', extensions: ['json', 'jsonl'] }],
    });
    if (!selected || Array.isArray(selected)) return null;
    const bytes = await invoke('read_local_file_bytes', { path: selected });
    const name = selected.split(/[\\/]/).pop() || 'receipt.json';
    return { name, path: selected, text: new TextDecoder().decode(new Uint8Array(bytes)) };
  }
  return null;
}

export async function saveExportJson(defaultName, contents) {
  if (isTauri()) {
    const target = await dialogSave({
      defaultPath: defaultName,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    });
    if (!target) return null;
    await invoke('export_text_file', { path: target, contents });
    return target;
  }
  const blob = new Blob([contents], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = defaultName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return defaultName;
}
