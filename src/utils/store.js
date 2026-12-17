import { useSyncExternalStore } from "react";

// Penyimpanan dan cache
const cache = new Map();
const blocked = new Set();
const listeners = new Set();
let problem = "";

const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function reportProblem(message) {
  problem = message;
  queueMicrotask(emit);
}

const rawOf = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

// Baca dan cadangkan data rusak
function read(key, parse, raw) {
  const backup = () => {
    try {
      localStorage.setItem(`${key}__rusak`, raw);
    } catch {
      blocked.add(key);
    }
    reportProblem("Sebagian data tersimpan tidak valid. Salinannya dicadangkan.");
  };

  try {
    return parse(raw, backup);
  } catch {
    if (raw !== null) backup();
    return parse(null);
  }
}

export function load(key, parse) {
  if (!cache.has(key)) {
    const raw = rawOf(key);
    cache.set(key, { raw, value: read(key, parse, raw) });
  }
  return cache.get(key).value;
}

export function save(key, value) {
  const raw = typeof value === "string" ? value : JSON.stringify(value);
  try {
    if (blocked.has(key)) throw new Error("blocked");
    if (localStorage.getItem(key) !== raw) localStorage.setItem(key, raw);
  } catch {
    reportProblem(
      "Penyimpanan penuh atau diblokir. Perubahan tidak disimpan, data lama tetap aman.",
    );
    return false;
  }
  cache.set(key, { raw, value });
  emit();
  return true;
}

// Hapus satu kunci dari penyimpanan
export function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    reportProblem("Penyimpanan diblokir. Data tidak bisa dihapus.");
    return false;
  }
  cache.delete(key);
  emit();
  return true;
}

// Ubah dari data terbaru
export function update(key, parse, change) {
  if (cache.has(key) && cache.get(key).raw !== rawOf(key)) cache.delete(key);
  const current = load(key, parse);
  const next = change(current);
  return next === current || save(key, next);
}

export const useStored = (key, parse) => {
  const snapshot = () => load(key, parse);
  return useSyncExternalStore(subscribe, snapshot, snapshot);
};

export const useStorageProblem = () => {
  const snapshot = () => problem;
  return useSyncExternalStore(subscribe, snapshot, snapshot);
};

// Sinkronisasi antar-tab
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === null) cache.clear();
    else if (!cache.delete(event.key)) return;
    emit();
  });
}
