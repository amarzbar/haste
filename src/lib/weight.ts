// Weight trend: a 7-day trailing average so daily water swings don't dominate.
export interface WeightPoint { id: string; at: number; kg: number }

const D = 86_400_000;
const WINDOW = 7 * D;

export function trend<T extends WeightPoint>(entries: T[]): (T & { avg: number })[] {
  const sorted = [...entries].sort((a, b) => a.at - b.at);
  return sorted.map(e => {
    const win = sorted.filter(o => o.at <= e.at && o.at > e.at - WINDOW);
    return { ...e, avg: win.reduce((s, o) => s + o.kg, 0) / win.length };
  });
}

// Change in the trend over the last `days` days, or null without data from
// both ends of the period.
export function changeOver(entries: WeightPoint[], days: number, now = Date.now()): number | null {
  const pts = trend(entries).filter(p => p.at <= now);
  if (pts.length < 2) return null;
  const last = pts[pts.length - 1];
  const then = [...pts].reverse().find(p => p.at <= now - days * D) ?? pts[0];
  if (then === last || last.at - then.at < D) return null;
  return Math.round((last.avg - then.avg) * 10) / 10;
}
