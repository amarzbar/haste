// Which notifications are due right now. Pure: takes the saved app state, the
// current time and the sent log ({ key: sentAt }), returns what to send. Each
// notification has a key so it goes out at most once.

const H = 3_600_000;
const M = 60_000;

// A notification is only sent inside a short window after its moment, so a
// server that was down for a while doesn't fire a pile of stale alerts.
const LATE_LIMIT = 20 * M;

// Wall-clock time in a time zone: { day: 'YYYY-MM-DD', minutes: since midnight }
function localClock(now, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(now)).map(p => [p.type, p.value]),
  );
  return { day: `${parts.year}-${parts.month}-${parts.day}`, minutes: +parts.hour * 60 + +parts.minute };
}

function parseHHMM(s) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s || '');
  return m ? +m[1] * 60 + +m[2] : null;
}

const fmtH = h => (Number.isInteger(h) ? `${h}h` : `${h.toFixed(1)}h`);

export function dueNotifications(state, now, sent) {
  const s = state?.settings;
  if (!s?.notifications) return [];
  const on = s.notify ?? {};
  // Stored as { id: fast } so devices merge per fast; arrays work too.
  const fasts = Object.values(state.fasts ?? {});
  const out = [];
  const add = (key, title, body) => { if (!sent[key]) out.push({ key, title, body, url: '/' }); };

  const running = fasts.find(f => f && f.end === null);
  if (running) {
    const goal = running.start + running.goalH * H;
    if (on.hourLeft && running.goalH > 1 && now >= goal - H && now < goal && now - (goal - H) <= LATE_LIMIT) {
      add(`hourLeft:${running.id}`, '1 hour to go', `Your ${fmtH(running.goalH)} fast finishes in an hour. Nearly there.`);
    }
    if (on.goal && now >= goal && now - goal <= LATE_LIMIT) {
      add(`goal:${running.id}`, 'Fast complete', `You hit your ${fmtH(running.goalH)} goal. You can eat whenever you're ready.`);
    }
    return out;
  }

  // Not fasting: reminders around the usual start time
  const startMin = parseHHMM(s.usualStart);
  if (startMin === null) return out;
  let clock;
  try { clock = localClock(now, s.timeZone || 'UTC'); } catch { return out; }
  const sinceStart = clock.minutes - startMin;
  if (on.windowClosing && sinceStart >= -30 && sinceStart < -30 + LATE_LIMIT / M) {
    add(`closing:${clock.day}`, 'Eating window closes in 30 min', 'Time for your last meal or snack before the fast.');
  }
  if (on.startReminder && sinceStart >= 0 && sinceStart < LATE_LIMIT / M) {
    add(`start:${clock.day}`, 'Time to start your fast', "Tap to start the timer once you've finished eating.");
  }
  return out;
}
