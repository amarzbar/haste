// Pure fasting maths: no React, no storage. Times are epoch milliseconds.

export interface Fast {
  id: string;
  start: number;
  end: number | null; // null while the fast is running
  goalH: number;      // target length in hours, fixed when the fast starts
  note?: string;
}

export interface Plan { id: string; label: string; fastH: number; eatH: number; blurb: string }

export const PLANS: Plan[] = [
  { id: '14:10', label: '14:10', fastH: 14, eatH: 10, blurb: 'Gentle start: skip late snacks, eat breakfast a little later.' },
  { id: '16:8',  label: '16:8',  fastH: 16, eatH: 8,  blurb: 'The classic. Two or three meals inside an 8-hour window.' },
  { id: '18:6',  label: '18:6',  fastH: 18, eatH: 6,  blurb: 'A tighter window, usually two meals.' },
  { id: '20:4',  label: '20:4',  fastH: 20, eatH: 4,  blurb: 'One main meal and a smaller one close together.' },
  { id: 'omad',  label: 'OMAD',  fastH: 23, eatH: 1,  blurb: 'One meal a day.' },
];

const H = 3_600_000;

export const hoursBetween = (a: number, b: number) => (b - a) / H;

export function fastHours(f: Fast, now = Date.now()): number {
  return hoursBetween(f.start, f.end ?? now);
}

export function goalAt(f: Fast): number {
  return f.start + f.goalH * H;
}

export function progress(f: Fast, now = Date.now()): number {
  return Math.min(fastHours(f, now) / f.goalH, 1);
}

// Whether a finished fast counts as meeting its goal (streaks, history ticks).
export function isComplete(f: Fast): boolean {
  if (f.end === null) return false;
  const hours = fastHours(f);
  return hours >= f.goalH;
}

// Local calendar day, YYYY-MM-DD
export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDays(t: number, n: number): number {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

export type DayStatus = 'done' | 'short' | 'none';

// Every finished fast belongs to the day it ended on. A day with any fast that
// met its goal is 'done'; with only short ones it is 'short'.
export function dayStatuses(fasts: Fast[]): Map<string, DayStatus> {
  const out = new Map<string, DayStatus>();
  for (const f of fasts) {
    if (f.end === null) continue;
    const k = dayKey(f.end);
    if (isComplete(f)) out.set(k, 'done');
    else if (!out.has(k)) out.set(k, 'short');
  }
  return out;
}

// Consecutive days with a completed fast. Today only adds to the streak; a day
// that isn't over yet can't break it.
export function streak(fasts: Fast[], now = Date.now()): number {
  const days = dayStatuses(fasts);
  let t = days.get(dayKey(now)) === 'done' ? now : addDays(now, -1);
  let n = 0;
  while (days.get(dayKey(t)) === 'done') { n++; t = addDays(t, -1); }
  return n;
}

export function weekDots(fasts: Fast[], now = Date.now()): { day: string; status: DayStatus }[] {
  const days = dayStatuses(fasts);
  return Array.from({ length: 7 }, (_, i) => {
    const day = dayKey(addDays(now, i - 6));
    return { day, status: days.get(day) ?? 'none' };
  });
}

export function stats(fasts: Fast[]) {
  const done = fasts.filter(f => f.end !== null);
  const hours = done.map(f => fastHours(f));
  return {
    count: done.length,
    avgH: hours.length ? hours.reduce((a, b) => a + b, 0) / hours.length : 0,
    longestH: hours.length ? Math.max(...hours) : 0,
    completed: done.filter(isComplete).length,
  };
}

export function currentFast(fasts: Fast[]): Fast | null {
  return fasts.find(f => f.end === null) ?? null;
}

// "14:32" for hours, "14:32:07" with seconds
export function formatDuration(ms: number, seconds = false): string {
  const neg = ms < 0;
  const s = Math.floor(Math.abs(ms) / 1000);
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return (neg ? '-' : '') + `${hh}:${p(mm)}` + (seconds ? `:${p(ss)}` : '');
}

export function formatHours(h: number): string {
  const whole = Math.floor(h);
  const m = Math.round((h - whole) * 60);
  return m === 60 ? `${whole + 1}h` : m ? `${whole}h ${m}m` : `${whole}h`;
}
