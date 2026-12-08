import { useEffect, useState, useCallback } from 'react';
import { merge3, mergeServerWins } from './sync';
import { PLANS, type Fast } from '../lib/fasting';

export interface WeightEntry { id: string; at: number; kg: number; fastId?: string }

export type DarkMode = 'system' | 'light' | 'dark';
export const THEMES = ['ember', 'sunset', 'ocean', 'forest', 'plum'] as const;
export type Theme = (typeof THEMES)[number];

export interface Settings {
  onboardingDone: boolean;
  planId: string;        // one of PLANS, or 'custom'
  customH: number;       // fasting hours for the custom plan
  usualStart: string;    // "HH:MM", when the daily fast usually begins
  timeZone: string;
  notifications: boolean;
  notify: { hourLeft: boolean; goal: boolean; startReminder: boolean; windowClosing: boolean };
  unit: 'kg' | 'lb';
  heightCm: number | null;
  goalKg: number | null;
  darkMode: DarkMode;
  oled: boolean;
  theme: Theme;
}

export interface AppState {
  // Keyed by id, not arrays: the sync merge works per key, so a fast edited on
  // one device and a weight logged on another both survive.
  fasts: Record<string, Fast>;
  weights: Record<string, WeightEntry>;
  settings: Settings;
  updatedAt: number;
}

const guessZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'UTC'; } };

const DEFAULTS: AppState = {
  fasts: {},
  weights: {},
  settings: {
    onboardingDone: false,
    planId: '16:8',
    customH: 16,
    usualStart: '20:00',
    timeZone: typeof window !== 'undefined' ? guessZone() : 'UTC',
    notifications: false,
    notify: { hourLeft: true, goal: true, startReminder: true, windowClosing: false },
    unit: 'kg',
    heightCm: null,
    goalKg: null,
    darkMode: 'system',
    oled: false,
    theme: 'ember',
  },
  updatedAt: 0,
};

export function planHours(s: Settings): number {
  return s.planId === 'custom' ? s.customH : (PLANS.find(p => p.id === s.planId)?.fastH ?? 16);
}

export const KG_PER_LB = 0.45359237;
export const toUnit = (kg: number, unit: Settings['unit']) => (unit === 'kg' ? kg : kg / KG_PER_LB);
export const fromUnit = (v: number, unit: Settings['unit']) => (unit === 'kg' ? v : v * KG_PER_LB);

const newId = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);

// ─── Local storage + server sync (from Salik's store) ────────────────────────
// Every write lands in localStorage at once; the whole state is then mirrored
// to the server in the background. Each device keeps the server copy it last
// synced with (the "base"); a write carries the base's updatedAt and the
// server refuses it (409) if another device wrote since, and the two are then
// merged against the base (./sync.ts) instead of one replacing the other.

const LOCAL_KEY = 'haste';
const BASE_KEY = 'haste-sync-base';

function deepMerge(base: unknown, override: unknown): unknown {
  if (typeof base !== 'object' || base === null) return override ?? base;
  if (typeof override !== 'object' || override === null) return base;
  if (Array.isArray(base) || Array.isArray(override)) return override;
  const result = { ...(base as object) } as Record<string, unknown>;
  for (const k of Object.keys(override as object)) {
    result[k] = deepMerge((base as Record<string, unknown>)[k], (override as Record<string, unknown>)[k]);
  }
  return result;
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return deepMerge(DEFAULTS, JSON.parse(raw)) as AppState;
  } catch { /* ignore */ }
  return structuredClone(DEFAULTS);
}

interface SyncBase { updatedAt: number; state: AppState }

function loadBase(): SyncBase | null {
  try {
    if (!localStorage.getItem(LOCAL_KEY)) { localStorage.removeItem(BASE_KEY); return null; }
    const raw = localStorage.getItem(BASE_KEY);
    if (raw) return JSON.parse(raw) as SyncBase;
  } catch { /* ignore */ }
  return null;
}

let _state = load();
const _listeners = new Set<() => void>();
let _base: SyncBase | null = loadBase();
let _booted = false;
let _inFlight = false;
let _dirty = false;
let _pushTimer: ReturnType<typeof setTimeout> | null = null;

const emit = () => _listeners.forEach(cb => cb());

function saveLocal() {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(_state)); } catch { /* ignore */ }
}

function setBase(state: AppState) {
  _base = { updatedAt: typeof state.updatedAt === 'number' ? state.updatedAt : 0, state };
  try { localStorage.setItem(BASE_KEY, JSON.stringify(_base)); } catch { /* ignore */ }
}

function withoutMeta(s: AppState) {
  const { updatedAt: _ignored, ...rest } = s;
  return rest;
}

const localChanged = () => (_base ? _state.updatedAt !== _base.updatedAt : _state.updatedAt > 0);

function reconcile(server: AppState) {
  const serverAt = typeof server.updatedAt === 'number' ? server.updatedAt : 0;
  if (_base && serverAt === _base.updatedAt) return;
  if (!localChanged()) {
    _state = deepMerge(DEFAULTS, server) as AppState;
  } else {
    const merged = _base
      ? merge3(withoutMeta(_base.state), withoutMeta(_state), withoutMeta(server))
      : mergeServerWins(withoutMeta(_state), withoutMeta(server));
    _state = { ...(deepMerge(DEFAULTS, merged) as AppState), updatedAt: Date.now() };
  }
  setBase(server);
  saveLocal();
  emit();
}

async function pushNow(): Promise<void> {
  if (!_booted || !localChanged()) return;
  if (_inFlight) { _dirty = true; return; }
  _inFlight = true;
  const sent = _state;
  try {
    const res = await fetch('/api/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: sent, base: _base ? _base.updatedAt : null }),
      keepalive: true,
    });
    if (res.ok) setBase(sent);
    else if (res.status === 409) {
      const { state } = await res.json();
      if (state) { reconcile(state); _dirty = true; }
    }
  } catch { /* offline: retried on the next change or launch */ }
  finally {
    _inFlight = false;
    if (_dirty) { _dirty = false; pushNow(); }
  }
}

function schedulePush() {
  if (_pushTimer) clearTimeout(_pushTimer);
  // Short debounce: starting or ending a fast should reach the server (and its
  // notification schedule) quickly.
  _pushTimer = setTimeout(() => { _pushTimer = null; pushNow(); }, 400);
}

function flushPending() {
  if (_pushTimer) { clearTimeout(_pushTimer); _pushTimer = null; pushNow(); }
}

async function syncFromServer() {
  try {
    const res = await fetch('/api/state', { cache: 'no-store' });
    if (res.ok) {
      const { state } = await res.json();
      if (state) reconcile(state);
    }
  } catch { /* offline on launch */ }
  finally { _booted = true; pushNow(); }
}

if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPending();
    else syncFromServer(); // pick up a fast started on another device
  });
  window.addEventListener('pagehide', flushPending);
  syncFromServer();
}

function setState(fn: (s: AppState) => AppState) {
  _state = { ...fn(_state), updatedAt: Date.now() };
  saveLocal();
  emit();
  schedulePush();
}

export function clearLocalData() {
  try { localStorage.removeItem(LOCAL_KEY); localStorage.removeItem(BASE_KEY); } catch { /* ignore */ }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAppStore() {
  const [, tick] = useState(0);
  useEffect(() => {
    const cb = () => tick(n => n + 1);
    _listeners.add(cb);
    return () => { _listeners.delete(cb); };
  }, []);

  const startFast = useCallback((at = Date.now()) => {
    setState(s => {
      if (Object.values(s.fasts).some(f => f.end === null)) return s;
      const id = newId();
      return { ...s, fasts: { ...s.fasts, [id]: { id, start: at, end: null, goalH: planHours(s.settings) } } };
    });
  }, []);

  const endFast = useCallback((at = Date.now()) => {
    let endedId: string | null = null;
    setState(s => {
      const cur = Object.values(s.fasts).find(f => f.end === null);
      if (!cur) return s;
      endedId = cur.id;
      return { ...s, fasts: { ...s.fasts, [cur.id]: { ...cur, end: Math.max(at, cur.start) } } };
    });
    return endedId;
  }, []);

  const updateFast = useCallback((id: string, patch: Partial<Fast>) => {
    setState(s => (s.fasts[id] ? { ...s, fasts: { ...s.fasts, [id]: { ...s.fasts[id], ...patch } } } : s));
  }, []);

  const deleteFast = useCallback((id: string) => {
    setState(s => { const fasts = { ...s.fasts }; delete fasts[id]; return { ...s, fasts }; });
  }, []);

  const addFast = useCallback((f: Omit<Fast, 'id'>) => {
    const id = newId();
    setState(s => ({ ...s, fasts: { ...s.fasts, [id]: { ...f, id } } }));
  }, []);

  const addWeight = useCallback((kg: number, at = Date.now(), fastId?: string) => {
    const id = newId();
    setState(s => ({ ...s, weights: { ...s.weights, [id]: { id, at, kg, ...(fastId ? { fastId } : {}) } } }));
  }, []);

  const updateWeight = useCallback((id: string, patch: Partial<WeightEntry>) => {
    setState(s => (s.weights[id] ? { ...s, weights: { ...s.weights, [id]: { ...s.weights[id], ...patch } } } : s));
  }, []);

  const deleteWeight = useCallback((id: string) => {
    setState(s => { const weights = { ...s.weights }; delete weights[id]; return { ...s, weights }; });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState(s => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  return {
    state: _state,
    fasts: Object.values(_state.fasts).sort((a, b) => b.start - a.start),
    weights: Object.values(_state.weights).sort((a, b) => b.at - a.at),
    startFast, endFast, updateFast, deleteFast, addFast,
    addWeight, updateWeight, deleteWeight, updateSettings,
  };
}

// Ticks every second (or other interval) while mounted, for live timers.
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    const onVis = () => setNow(Date.now());
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
  }, [intervalMs]);
  return now;
}
