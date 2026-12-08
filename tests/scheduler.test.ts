import { describe, it, expect } from 'bun:test';
import { dueNotifications } from '../server/due.js';

const H = 3_600_000;
const M = 60_000;
const base = (over: Record<string, unknown> = {}) => ({
  fasts: [] as unknown[],
  settings: {
    notifications: true, timeZone: 'America/Toronto', usualStart: '20:00',
    notify: { hourLeft: true, goal: true, startReminder: true, windowClosing: true },
    ...over,
  },
});

describe('dueNotifications', () => {
  const start = Date.UTC(2026, 11, 8, 1, 0); // 8 PM Toronto, Dec 7
  const running = { id: 'f1', start, end: null, goalH: 16 };

  it('sends "1 hour left" once, inside the last hour', () => {
    const s = { ...base(), fasts: [running] };
    const now = start + 15 * H + 5 * M;
    const out = dueNotifications(s, now, {});
    expect(out.map(n => n.key)).toEqual(['hourLeft:f1']);
    expect(dueNotifications(s, now, { 'hourLeft:f1': now })).toEqual([]);
  });

  it('sends "goal reached" after the goal, but not hours later', () => {
    const s = { ...base(), fasts: [running] };
    expect(dueNotifications(s, start + 16 * H + M, {}).map(n => n.key)).toContain('goal:f1');
    expect(dueNotifications(s, start + 19 * H, {}).map(n => n.key)).not.toContain('goal:f1');
  });

  it('sends nothing for a finished fast', () => {
    const s = { ...base(), fasts: [{ ...running, end: start + 10 * H }] };
    expect(dueNotifications(s, start + 15.5 * H, {})).toEqual([]);
  });

  it('reminds to start at the usual time when not fasting, once a day', () => {
    const now = Date.UTC(2026, 11, 9, 1, 2); // 8:02 PM Toronto, Dec 8
    const out = dueNotifications(base(), now, {});
    expect(out.map(n => n.key)).toEqual(['start:2026-12-08']);
    expect(dueNotifications(base(), now, { 'start:2026-12-08': now })).toEqual([]);
  });

  it('warns 30 minutes before the eating window closes', () => {
    const now = Date.UTC(2026, 11, 9, 0, 31); // 7:31 PM Toronto
    expect(dueNotifications(base(), now, {}).map(n => n.key)).toEqual(['closing:2026-12-08']);
  });

  it('skips the start reminders while a fast is running', () => {
    const s = { ...base(), fasts: [{ ...running, start: Date.UTC(2026, 11, 8, 23) }] };
    expect(dueNotifications(s, Date.UTC(2026, 11, 9, 1, 2), {})).toEqual([]);
  });

  it('respects the switches and the master toggle', () => {
    const now = Date.UTC(2026, 11, 9, 1, 2);
    expect(dueNotifications(base({ notifications: false }), now, {})).toEqual([]);
    const off = base({ notify: { hourLeft: true, goal: true, startReminder: false, windowClosing: true } });
    expect(dueNotifications(off, now, {})).toEqual([]);
  });

  it('handles no state at all', () => {
    expect(dueNotifications(null, Date.now(), {})).toEqual([]);
  });
});
