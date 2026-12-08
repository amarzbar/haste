import { useEffect, useState, type ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { LuBell, LuPalette, LuTimer, LuScale, LuInfo, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { useAppStore, THEMES, clearLocalData, toUnit, fromUnit, type Settings, type Theme } from '../store';
import { subscribeToPush, unsubscribeFromPush } from '../push';
import { PLANS, formatHours } from '../lib/fasting';

type Page = 'plan' | 'notifications' | 'appearance' | 'body' | 'about';
const MENU: { page: Page; icon: IconType; label: string; sub: string }[] = [
  { page: 'plan', icon: LuTimer, label: 'Fasting plan', sub: 'Plan and usual start time' },
  { page: 'notifications', icon: LuBell, label: 'Notifications', sub: 'Timer alerts and reminders' },
  { page: 'body', icon: LuScale, label: 'Body', sub: 'Units, height and goal weight' },
  { page: 'appearance', icon: LuPalette, label: 'Appearance', sub: 'Light, dark and colour theme' },
  { page: 'about', icon: LuInfo, label: 'About', sub: 'App info and data' },
];
const SWATCH: Record<Theme, string> = { ember: '#D9621C', sunset: '#C2365A', ocean: '#1F6FB2', forest: '#1C7A52', plum: '#7A4BB0' };

export default function SettingsScreen({ onBack }: { onBack: () => void }) {
  const [page, setPage] = useState<Page | null>(null);
  const title = page ? MENU.find(m => m.page === page)!.label : 'Settings';
  return (
    <div className="min-h-[calc(100dvh+1px)] bg-background">
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border flex items-center gap-1 px-2"
        style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 12px) + var(--edge-ramp))', paddingBottom: 10 }}>
        <button onClick={() => (page ? setPage(null) : onBack())} className="flex items-center text-primary font-medium text-[15px] px-2 py-1">
          <LuChevronLeft size={20} /> {page ? 'Settings' : 'Back'}
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold">{title}</h1>
      </header>
      <div key={page ?? 'menu'} className={`px-4 py-4 space-y-3 ${page ? 'subpage' : ''}`}>
        {!page && (
          <div className="bg-card border border-border rounded-2xl divide-y divide-border">
            {MENU.map(({ page: p, icon: Icon, label, sub }) => (
              <button key={p} onClick={() => setPage(p)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
                <span className="w-8 h-8 rounded-lg bg-secondary text-secondary-fg flex items-center justify-center"><Icon size={17} /></span>
                <span className="flex-1"><span className="block text-[15px] font-medium">{label}</span><span className="block text-[12.5px] text-muted-fg">{sub}</span></span>
                <LuChevronRight className="text-muted-fg" />
              </button>
            ))}
          </div>
        )}
        {page === 'plan' && <PlanPage />}
        {page === 'notifications' && <NotificationsPage />}
        {page === 'body' && <BodyPage />}
        {page === 'appearance' && <AppearancePage />}
        {page === 'about' && <AboutPage />}
      </div>
    </div>
  );
}

export function Group({ title, children, note }: { title?: string; children: ReactNode; note?: ReactNode }) {
  return (
    <div>
      {title && <h2 className="eyebrow px-1 mb-1.5">{title}</h2>}
      <div className="bg-card border border-border rounded-2xl divide-y divide-border">{children}</div>
      {note && <p className="text-[12.5px] text-muted-fg px-1 mt-1.5 leading-relaxed">{note}</p>}
    </div>
  );
}

function Toggle({ label, sub, on, onChange, disabled }: { label: string; sub?: string; on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={`flex items-center gap-3 px-4 py-3 ${disabled ? 'opacity-50' : ''}`}>
      <span className="flex-1"><span className="block text-[15px]">{label}</span>{sub && <span className="block text-[12.5px] text-muted-fg">{sub}</span>}</span>
      <button role="switch" aria-checked={on} disabled={disabled} onClick={() => onChange(!on)}
        className={`w-12 h-7 rounded-full relative transition-colors ${on ? 'bg-primary' : 'bg-border'}`}>
        <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}

export function PlanPicker({ s, update }: { s: Settings; update: (p: Partial<Settings>) => void }) {
  return (
    <div className="space-y-2">
      {[...PLANS, { id: 'custom', label: 'Custom', fastH: s.customH, eatH: 24 - s.customH, blurb: 'Your own fasting length.' }].map(p => {
        const on = s.planId === p.id;
        return (
          <button key={p.id} onClick={() => update({ planId: p.id })}
            className={`w-full text-left rounded-2xl border px-4 py-3 ${on ? 'border-primary bg-secondary' : 'border-border bg-card'}`}>
            <div className="flex items-baseline gap-2">
              <span className={`text-[16px] font-bold ${on ? 'text-secondary-fg' : ''}`}>{p.label}</span>
              <span className="text-[13px] text-muted-fg">{formatHours(p.fastH)} fast</span>
            </div>
            <p className="text-[13px] text-muted-fg mt-0.5">{p.blurb}</p>
            {p.id === 'custom' && on && (
              <input type="number" min={1} max={168} step={0.5} value={s.customH} onClick={e => e.stopPropagation()}
                onChange={e => update({ customH: Math.max(1, Math.min(168, Number(e.target.value) || 1)) })}
                className="mt-2 w-28 bg-card rounded-lg px-3 py-2 text-[16px] border border-border" />
            )}
          </button>
        );
      })}
    </div>
  );
}

function PlanPage() {
  const { state, updateSettings } = useAppStore();
  const s = state.settings;
  return (
    <>
      <PlanPicker s={s} update={updateSettings} />
      <Group title="Usual start" note="When your daily fast usually begins (your last meal ends). Used for reminders. Changing the plan applies to your next fast.">
        <label className="flex items-center justify-between px-4 py-3">
          <span className="text-[15px]">Start fasting at</span>
          <input type="time" value={s.usualStart} onChange={e => updateSettings({ usualStart: e.target.value })}
            className="bg-muted rounded-lg px-2 py-1 text-[16px]" />
        </label>
      </Group>
    </>
  );
}

function NotificationsPage() {
  const { state, updateSettings } = useAppStore();
  const s = state.settings;
  const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');
  const [status, setStatus] = useState<'idle' | 'working' | 'ok' | 'failed'>('idle');
  const [tested, setTested] = useState(false);

  useEffect(() => {
    // Keep the saved time zone current, so reminders follow you when you travel
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && tz !== s.timeZone) updateSettings({ timeZone: tz });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function enable() {
    if (typeof Notification === 'undefined') return;
    const p = await Notification.requestPermission();
    setPerm(p);
    if (p !== 'granted') return;
    setStatus('working');
    const ok = await subscribeToPush();
    setStatus(ok ? 'ok' : 'failed');
    if (ok) updateSettings({ notifications: true });
  }

  async function disable() {
    updateSettings({ notifications: false });
    await unsubscribeFromPush();
  }

  const n = s.notify;
  const set = (k: keyof Settings['notify']) => (v: boolean) => updateSettings({ notify: { ...n, [k]: v } });
  const isIOS = /iPhone|iPad/.test(navigator.userAgent);
  const standalone = window.matchMedia('(display-mode: standalone)').matches;

  return (
    <>
      <Group note={
        perm === 'unsupported' ? 'This browser does not support notifications.'
          : isIOS && !standalone ? 'On iPhone, add Haste to your Home Screen first (Share → Add to Home Screen), then turn notifications on from the installed app.'
          : perm === 'denied' ? 'Notifications are blocked for this site. Allow them in your browser or system settings.'
          : status === 'failed' ? "Couldn't register this device with the server. Check you're using the installed app and try again."
          : 'Sent by your Haste server, so they arrive even when the app is closed.'
      }>
        <Toggle label="Notifications" sub={s.notifications ? 'On for this device' : 'Off'} on={s.notifications && perm === 'granted'}
          onChange={v => (v ? enable() : disable())} disabled={perm === 'unsupported' || status === 'working'} />
      </Group>
      <Group title="While fasting">
        <Toggle label="1 hour left" on={n.hourLeft} onChange={set('hourLeft')} disabled={!s.notifications} />
        <Toggle label="Goal reached" sub="Tells you when you can eat" on={n.goal} onChange={set('goal')} disabled={!s.notifications} />
      </Group>
      <Group title="While eating" note={`Based on your usual start time, ${s.usualStart}. Skipped while a fast is running.`}>
        <Toggle label="Eating window closing" sub="30 minutes before your usual start" on={n.windowClosing} onChange={set('windowClosing')} disabled={!s.notifications} />
        <Toggle label="Time to start" sub="At your usual start, if you haven't started" on={n.startReminder} onChange={set('startReminder')} disabled={!s.notifications} />
      </Group>
      {s.notifications && (
        <button onClick={async () => { await fetch('/api/push/test', { method: 'POST' }); setTested(true); }}
          className="w-full bg-card border border-border rounded-2xl py-3 font-medium text-primary">
          {tested ? 'Sent. Check your lock screen.' : 'Send a test notification'}
        </button>
      )}
    </>
  );
}

function BodyPage() {
  const { state, updateSettings } = useAppStore();
  const s = state.settings;
  const [goal, setGoal] = useState(s.goalKg ? toUnit(s.goalKg, s.unit).toFixed(1) : '');
  return (
    <>
      <Group title="Units">
        <div className="flex p-1 m-3 bg-muted rounded-xl">
          {(['kg', 'lb'] as const).map(u => (
            <button key={u} onClick={() => { updateSettings({ unit: u }); if (s.goalKg) setGoal(toUnit(s.goalKg, u).toFixed(1)); }}
              className={`flex-1 py-2 rounded-lg font-medium ${s.unit === u ? 'bg-card shadow-sm' : 'text-muted-fg'}`}>{u}</button>
          ))}
        </div>
      </Group>
      <Group note="Height is only used to show BMI on the Weight tab.">
        <label className="flex items-center justify-between px-4 py-3">
          <span className="text-[15px]">Height (cm)</span>
          <input type="number" inputMode="decimal" value={s.heightCm ?? ''} placeholder="–"
            onChange={e => updateSettings({ heightCm: Number(e.target.value) > 0 ? Number(e.target.value) : null })}
            className="w-24 bg-muted rounded-lg px-2 py-1 text-[16px] text-right" />
        </label>
        <label className="flex items-center justify-between px-4 py-3">
          <span className="text-[15px]">Goal weight ({s.unit})</span>
          <input type="number" inputMode="decimal" step="0.1" value={goal} placeholder="–"
            onChange={e => { setGoal(e.target.value); updateSettings({ goalKg: Number(e.target.value) > 0 ? fromUnit(Number(e.target.value), s.unit) : null }); }}
            className="w-24 bg-muted rounded-lg px-2 py-1 text-[16px] text-right" />
        </label>
      </Group>
    </>
  );
}

function AppearancePage() {
  const { state, updateSettings } = useAppStore();
  const s = state.settings;
  return (
    <>
      <Group title="Mode">
        <div className="flex p-1 m-3 bg-muted rounded-xl">
          {(['system', 'light', 'dark'] as const).map(m => (
            <button key={m} onClick={() => updateSettings({ darkMode: m })}
              className={`flex-1 py-2 rounded-lg font-medium capitalize ${s.darkMode === m ? 'bg-card shadow-sm' : 'text-muted-fg'}`}>{m}</button>
          ))}
        </div>
        <Toggle label="Pure black" sub="True black background in dark mode, for OLED screens" on={s.oled} onChange={v => updateSettings({ oled: v })} />
      </Group>
      <Group title="Colour">
        <div className="flex justify-around px-4 py-4">
          {THEMES.map(t => (
            <button key={t} onClick={() => updateSettings({ theme: t })} className="flex flex-col items-center gap-1.5">
              <span className={`w-10 h-10 rounded-full ${s.theme === t ? 'ring-2 ring-offset-2 ring-offset-card ring-foreground' : ''}`} style={{ background: SWATCH[t] }} />
              <span className="text-[11.5px] capitalize text-muted-fg">{t}</span>
            </button>
          ))}
        </div>
      </Group>
    </>
  );
}

function AboutPage() {
  const { fasts, weights } = useAppStore();
  const [cleared, setCleared] = useState(false);
  return (
    <>
      <Group>
        <div className="px-4 py-4">
          <p className="text-[17px] font-bold">Haste</p>
          <p className="text-[13.5px] text-muted-fg mt-1 leading-relaxed">
            A self-hosted intermittent fasting tracker. Your data lives on this device and your own server, nowhere else.
            {' '}{fasts.length} fasts and {weights.length} weigh-ins saved.
          </p>
          <p className="text-[13px] text-muted-fg mt-3 leading-relaxed">
            Haste is a tracker, not medical advice. See Learn → Who shouldn't fast before starting.
          </p>
        </div>
      </Group>
      <Group note="Clears this device's copy only. On the next launch everything is loaded from the server again; nothing on the server is deleted.">
        <button onClick={() => { clearLocalData(); setCleared(true); }} className="w-full px-4 py-3 text-left text-destructive text-[15px]">
          {cleared ? 'Cleared. Close and reopen the app.' : 'Reset this device'}
        </button>
      </Group>
    </>
  );
}
