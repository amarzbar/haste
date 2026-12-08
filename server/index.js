import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as store from './store.js';
import * as push from './push.js';
import * as scheduler from './scheduler.js';

const app = express();
const PORT = process.env.PORT || 3012;
const DIST_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

app.use(express.json({ limit: '2mb' }));

// ── State sync (single user: the whole app state as one blob) ──────────
app.get('/api/state', (req, res) => res.json({ state: store.getState() }));

// A write names the server version it was based on (`base`, the updatedAt of
// the copy the device last synced with). If another device has written since,
// it is refused with the current state so the device can merge and retry.
app.put('/api/state', (req, res) => {
  const { state, base } = req.body || {};
  if (!state || typeof state !== 'object') return res.status(400).json({ error: 'missing state' });
  const current = store.getState();
  if (current) {
    const currentAt = typeof current.updatedAt === 'number' ? current.updatedAt : 0;
    if (base !== currentAt) return res.status(409).json({ state: current });
  }
  store.setState(state);
  // A fast may have just started or ended: check right away instead of
  // waiting up to a minute.
  scheduler.tick().catch(() => {});
  res.json({ ok: true });
});

// ── Push ───────────────────────────────────────────────────────────────
app.get('/api/push/vapid-public-key', (req, res) => res.json({ publicKey: push.vapidKeys.publicKey }));
app.post('/api/push/subscribe', (req, res) => {
  if (!req.body?.endpoint) return res.status(400).json({ error: 'invalid subscription' });
  store.addSubscription(req.body);
  res.json({ ok: true });
});
app.post('/api/push/unsubscribe', (req, res) => {
  if (req.body?.endpoint) store.removeSubscription(req.body.endpoint);
  res.json({ ok: true });
});
app.post('/api/push/test', async (req, res) => {
  await push.sendToAll({ title: 'Haste', body: 'Test notification. Reminders are working.', url: '/' });
  res.json({ ok: true });
});
app.get('/api/health', (req, res) => res.json({ ok: true }));

// ── App ────────────────────────────────────────────────────────────────
app.use(express.static(DIST_DIR, { index: false }));
app.get('*', (req, res) => res.sendFile(path.join(DIST_DIR, 'index.html')));

app.listen(PORT, () => console.log(`Haste listening on :${PORT}`));
scheduler.start();
