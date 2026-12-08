# Haste

A self-hosted intermittent fasting tracker: a fasting timer with stage
markers, notifications from your own server, streaks and history, weight
logging, and a Learn tab with guides and plain-language summaries of the
research. An installable PWA, built the same way as
[Salik](https://github.com/amarzbar/salik), with the same look in amber.

## Features

- **Today:** a live timer ring with tick marks at each fasting stage, what
  stage you're in and when the next one comes, one button to start or end, and
  "I started earlier" for when you forget to tap. Ending a fast offers to log
  your weight.
- **Plans:** 14:10, 16:8, 18:6, 20:4, OMAD, or custom hours. A fast keeps the
  goal it started with.
- **History:** a month calendar (goal met / short), stats (count, average,
  longest, current and best streak), and every fast, editable. Past fasts can
  be added by hand.
- **Weight:** kg or lb, a 7-day trend line over the daily weigh-ins, change
  over 30d / 90d / 1y, BMI if you set a height, and a goal line.
- **Learn:** guides (starting out, choosing a plan, what breaks a fast,
  breaking a fast, hunger, electrolytes, exercise, and who shouldn't fast),
  the stage timeline, 14 studies with what each did and didn't show, and
  further reading. Everything works offline.
- **Notifications** (Web Push; on iPhone the app must be installed to the Home
  Screen): 1 hour left, goal reached, eating window closing (30 min before your
  usual start), and time to start. Each can be switched off.
- **Settings:** plan and usual start time, notifications, units, height, goal
  weight, light / dark / pure black, five colour themes.

The stage hour marks are approximate and the app says so. Every study DOI was
checked against Crossref; see `src/content/studies.ts`.

## How it works

```
React + Vite PWA ──(localStorage, instant)──▶ UI
      │
      └── PUT /api/state (debounced) ──▶ Express ──▶ data/state.json
                                          │
                                 node-cron (60s) + on every write
                                          └──▶ server/due.js ──▶ web-push ──▶ phone
```

- **Local first, single user.** Same sync engine as Salik: every change is
  saved on the device, then mirrored to the server. Fasts and weigh-ins are
  stored by id, so edits on two devices merge per entry instead of one
  overwriting the other.
- **The server decides when to notify.** `server/due.js` is a pure function
  of the saved state, the time and a sent log, so each alert goes out once,
  and never more than 20 minutes late after downtime.

| Path | What it is |
| --- | --- |
| `src/lib/fasting.ts` | Fasting maths: progress, streaks, week dots, stats |
| `src/lib/stages.ts` | Fasting stages and their sources |
| `src/lib/weight.ts` | 7-day trend and change over a period |
| `src/content/` | Guides, reading list and the study library |
| `src/store/` | App state and server sync (from Salik) |
| `src/screens/` | One component per tab, plus settings and onboarding |
| `server/due.js` | Which notifications are due now (pure, tested) |
| `server/scheduler.js` | Runs `due.js` every minute and sends pushes |
| `public/sw.js` | Service worker: offline shell and push display |

## Running it

### Production (mavis)

Runs in Docker on port **3014** (Salik is on 3011, Vaultwarden on 3012),
bound to mavis's Tailscale IP. Nginx Proxy Manager terminates HTTPS for
**https://haste.amarzbar.xyz** (a DNS-only Cloudflare A record pointing at
100.67.68.86, so only the tailnet can reach it) and forwards to
100.67.68.86:3014. Web Push needs the HTTPS.

```bash
git clone https://github.com/amarzbar/haste.git ~/services/haste
cd ~/services/haste
echo HASTE_BIND=100.67.68.86 > .env
docker compose pull && docker compose up -d
```

Every push to `main` builds `ghcr.io/amarzbar/haste:latest` in GitHub
Actions. To update automatically, add the same cron job as Salik:

```cron
*/5 * * * * /home/mar/services/haste/scripts/auto-update.sh >> /home/mar/services/haste/auto-update.log 2>&1
```

Data lives in `./data/` (not in git): `state.json` (fasts, weights,
settings), `vapid.json` (the Web Push keys: **keep it**, or every device has
to subscribe again), `push-subscriptions.json`, `sent-log.json`, and daily
backups in `backups/`.

Without a domain, `sudo tailscale serve --bg --https=8444 http://127.0.0.1:3014`
(and no `.env`) serves it at https://mavis.chimera-alioth.ts.net:8444 instead.

### Local development

```bash
pnpm install          # or bun install
pnpm build && pnpm start          # app + API on http://localhost:3014
pnpm dev                          # Vite on :5173, proxies /api to :3014
pnpm test                         # bun test
```

Use `DATA_DIR=/some/tmp/dir` to keep test data away from real data. Open
`/#history`, `/#weight` or `/#learn` to start on a given tab.
