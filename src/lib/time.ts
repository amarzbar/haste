// Formatting helpers for local times and the <input type="datetime-local"> value.
export const fmtTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
export const fmtDay = (t: number) => new Date(t).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
export const fmtLongDay = (t: number) => new Date(t).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

export function fmtWhen(t: number, now = Date.now()): string {
  const d = new Date(t), n = new Date(now);
  const y = new Date(now); y.setDate(n.getDate() - 1);
  const tm = new Date(now); tm.setDate(n.getDate() + 1);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const day = same(d, n) ? 'today' : same(d, y) ? 'yesterday' : same(d, tm) ? 'tomorrow' : fmtDay(t);
  return `${fmtTime(t)} ${day}`;
}

export function toInput(t: number): string {
  const d = new Date(t - new Date(t).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
}
export const fromInput = (v: string) => new Date(v).getTime();
