// Single-user JSON-file persistence: the whole app state is one blob on disk.
// Adapted from Salik's server/store.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.DATA_DIR || path.join(here, '..', 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const SUBS_FILE = path.join(DATA_DIR, 'push-subscriptions.json');
const SENT_FILE = path.join(DATA_DIR, 'sent-log.json');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const BACKUPS_KEPT = 30;

function readJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

function writeJSON(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

// Before the first write of each day, keep a copy of yesterday's state.
function snapshotDaily() {
  if (!fs.existsSync(STATE_FILE)) return;
  try {
    const file = path.join(BACKUP_DIR, `state-${new Date().toISOString().slice(0, 10)}.json`);
    if (fs.existsSync(file)) return;
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    fs.copyFileSync(STATE_FILE, file);
    const old = fs.readdirSync(BACKUP_DIR).filter(f => /^state-.*\.json$/.test(f)).sort().slice(0, -BACKUPS_KEPT);
    for (const f of old) fs.unlinkSync(path.join(BACKUP_DIR, f));
  } catch (err) {
    console.error('state backup failed:', err.message);
  }
}

export const getState = () => readJSON(STATE_FILE, null);
export function setState(state) { snapshotDaily(); writeJSON(STATE_FILE, state); }

export const getSubscriptions = () => readJSON(SUBS_FILE, []);
export function addSubscription(sub) {
  const subs = getSubscriptions();
  if (!subs.find(s => s.endpoint === sub.endpoint)) { subs.push(sub); writeJSON(SUBS_FILE, subs); }
}
export function removeSubscription(endpoint) {
  writeJSON(SUBS_FILE, getSubscriptions().filter(s => s.endpoint !== endpoint));
}

export const getSentLog = () => readJSON(SENT_FILE, {});
export const setSentLog = log => writeJSON(SENT_FILE, log);
