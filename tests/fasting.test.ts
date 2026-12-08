import { describe, it, expect } from 'bun:test';
import {
  type Fast, PLANS, hoursBetween, fastHours, isComplete, progress, goalAt,
  streak, weekDots, dayKey, stats,
} from '../src/lib/fasting';

const H = 3_600_000;
// Local-time helper so tests don't depend on the machine's zone
const at = (y: number, mo: number, d: number, h = 0, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();
const fast = (start: number, hours: number | null, goalH = 16, id = String(start)): Fast =>
  ({ id, start, end: hours === null ? null : start + hours * H, goalH });

describe('plans', () => {
  it('has the common protocols with fasting + eating = 24h', () => {
    expect(PLANS.map(p => p.id)).toEqual(['14:10', '16:8', '18:6', '20:4', 'omad']);
    for (const p of PLANS) expect(p.fastH + p.eatH).toBe(24);
  });
});

describe('a single fast', () => {
  it('measures elapsed hours, using now for an open fast', () => {
    const s = at(2026, 12, 7, 20);
    expect(hoursBetween(s, s + 1.5 * H)).toBe(1.5);
    expect(fastHours(fast(s, 16.5))).toBe(16.5);
    expect(fastHours(fast(s, null), s + 3 * H)).toBe(3);
  });
  it('is complete when it reaches its goal', () => {
    const s = at(2026, 12, 7, 20);
    expect(isComplete(fast(s, 16))).toBe(true);
    expect(isComplete(fast(s, 15.9))).toBe(false);
    expect(isComplete(fast(s, null))).toBe(false); // still running
  });
  it('reports progress capped at 1 and the goal time', () => {
    const s = at(2026, 12, 7, 20);
    expect(progress(fast(s, null), s + 8 * H)).toBe(0.5);
    expect(progress(fast(s, null), s + 20 * H)).toBe(1);
    expect(goalAt(fast(s, null))).toBe(s + 16 * H);
  });
});

describe('streak', () => {
  // A fast counts for the day it ended on.
  const done = (d: number) => fast(at(2026, 12, d - 1, 20), 16);
  const now = at(2026, 12, 8, 18);

  it('counts consecutive days with a completed fast, ending today', () => {
    expect(streak([done(6), done(7), done(8)], now)).toBe(3);
  });
  it("doesn't break just because today has no fast yet", () => {
    expect(streak([done(6), done(7)], now)).toBe(2);
  });
  it('breaks on a missed day', () => {
    expect(streak([done(5), done(7), done(8)], now)).toBe(2);
  });
  it('ignores short fasts and open fasts', () => {
    const short = fast(at(2026, 12, 6, 20), 12);
    const open = fast(at(2026, 12, 8, 10), null);
    expect(streak([done(6), short, open], now)).toBe(0);
  });
});

describe('week and stats', () => {
  it('marks the last 7 days, oldest first', () => {
    const now = at(2026, 12, 8, 18);
    const dots = weekDots([fast(at(2026, 12, 6, 20), 16), fast(at(2026, 12, 4, 20), 10)], now);
    expect(dots).toHaveLength(7);
    expect(dots[6]).toEqual({ day: dayKey(now), status: 'none' });
    expect(dots[5].status).toBe('done'); // ended Dec 7
    expect(dots[3].status).toBe('short'); // the 10h fast ended Dec 5
  });
  it('averages finished fasts and finds the longest', () => {
    const s = at(2026, 12, 1, 20);
    const st = stats([fast(s, 16), fast(s + 24 * H, 18, 16, 'b'), fast(s + 48 * H, null, 16, 'c')]);
    expect(st).toEqual({ count: 2, avgH: 17, longestH: 18, completed: 2 });
  });
});
