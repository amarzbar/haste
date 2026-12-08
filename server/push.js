// Web Push with a VAPID key pair generated on first start (data/vapid.json).
// Adapted from Salik's server/push.js.
import fs from 'node:fs';
import path from 'node:path';
import webpush from 'web-push';
import * as store from './store.js';

const VAPID_FILE = path.join(store.DATA_DIR, 'vapid.json');

function loadOrCreateVapidKeys() {
  if (fs.existsSync(VAPID_FILE)) return JSON.parse(fs.readFileSync(VAPID_FILE, 'utf8'));
  const keys = webpush.generateVAPIDKeys();
  fs.mkdirSync(store.DATA_DIR, { recursive: true });
  fs.writeFileSync(VAPID_FILE, JSON.stringify(keys, null, 2));
  return keys;
}

export const vapidKeys = loadOrCreateVapidKeys();
webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', vapidKeys.publicKey, vapidKeys.privateKey);

// ttlSec: how long the push service may hold a message for an offline phone.
// Fasting alerts are time-bound, so they expire after an hour by default.
export async function sendToAll(payload, { ttlSec = 60 * 60 } = {}) {
  const body = JSON.stringify(payload);
  await Promise.all(store.getSubscriptions().map(sub =>
    webpush.sendNotification(sub, body, { urgency: 'high', TTL: ttlSec }).catch(err => {
      if (err.statusCode === 404 || err.statusCode === 410) store.removeSubscription(sub.endpoint);
      else console.error('[push] send failed:', err.statusCode, err.message);
    }),
  ));
}
