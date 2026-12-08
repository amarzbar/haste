// Once a minute: work out which fasting notifications are due (./due.js) and
// send them. The sent log stops repeats and is trimmed to the last 14 days.
import cron from 'node-cron';
import * as store from './store.js';
import { sendToAll } from './push.js';
import { dueNotifications } from './due.js';

const KEEP_MS = 14 * 24 * 3_600_000;

export async function tick(now = Date.now()) {
  const sent = store.getSentLog();
  const due = dueNotifications(store.getState(), now, sent);
  if (!due.length) return;
  for (const n of due) {
    await sendToAll({ title: n.title, body: n.body, url: n.url, tag: n.key.split(':')[0] });
    sent[n.key] = now;
  }
  for (const [k, t] of Object.entries(sent)) if (now - t > KEEP_MS) delete sent[k];
  store.setSentLog(sent);
}

export function start() {
  cron.schedule('* * * * *', () => tick().catch(err => console.error('[scheduler]', err)));
}
