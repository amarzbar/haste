import { describe, it, expect } from 'bun:test';
import { trend, changeOver } from '../src/lib/weight';

const D = 86_400_000;
const t0 = new Date(2026, 11, 1, 8).getTime();
const w = (day: number, kg: number) => ({ id: String(day), at: t0 + day * D, kg });

describe('weight trend', () => {
  it('averages the entries from the previous 7 days, oldest first', () => {
    const pts = trend([w(2, 82), w(0, 80), w(1, 81), w(10, 79)]);
    expect(pts.map(p => p.kg)).toEqual([80, 81, 82, 79]);
    expect(pts[2].avg).toBe(81);   // days 0-2
    expect(pts[3].avg).toBe(79);   // day 10: days 0-2 are outside the window
  });
  it('gives the change over a period using the trend, not single weigh-ins', () => {
    const entries = [w(0, 80), w(1, 80), w(29, 78), w(30, 77)];
    expect(changeOver(entries, 30, t0 + 30 * D)).toBe(-2.5); // 77.5 avg now vs 80 then
    expect(changeOver([w(0, 80)], 30, t0)).toBeNull();
  });
});
