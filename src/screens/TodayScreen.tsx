import { useState } from 'react';
import { LuFlame, LuChevronRight, LuPencil, LuCheck } from 'react-icons/lu';
import { useAppStore, useNow, planHours, toUnit, fromUnit } from '../store';
import {
  currentFast, fastHours, goalAt, formatDuration, formatHours, isComplete, streak, weekDots, type Fast,
} from '../lib/fasting';
import { stageAt, nextStage, type Stage } from '../lib/stages';
import { changeOver } from '../lib/weight';
import { fmtWhen, fmtDay, fmtLongDay, toInput, fromInput } from '../lib/time';
import TimerRing from '../components/TimerRing';
import Card from '../components/Card';
import StageSheet from '../components/StageSheet';
import FastSheet from '../components/FastSheet';
import BottomSheet from '../components/BottomSheet';
import type { TabId } from '../components/BottomNav';

const H = 3_600_000;

function nextStartAt(usual: string, now: number): number {
  const [h, m] = usual.split(':').map(Number);
  const d = new Date(now); d.setHours(h, m, 0, 0);
  if (d.getTime() < now - 6 * H) d.setDate(d.getDate() + 1);
  return d.getTime();
}

export default function TodayScreen({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const store = useAppStore();
  const { state, fasts, weights, startFast, endFast, updateFast, deleteFast, addWeight } = store;
  const s = state.settings;
  const now = useNow(1000);
  const cur = currentFast(fasts);
  const hours = cur ? fastHours(cur, now) : null;

  const [stageOpen, setStageOpen] = useState<Stage | null>(null);
  const [editing, setEditing] = useState<Fast | null>(null);
  const [startEarlier, setStartEarlier] = useState(false);
  const [justEnded, setJustEnded] = useState<string | null>(null);

  const last = fasts.find(f => f.end !== null) ?? null;
  const days = streak(fasts, now);
  const week = weekDots(fasts, now);
  const latestW = weights[0];
  const change30 = changeOver(weights, 30, now);

  function handleEnd() {
    const id = endFast();
    if (id) setJustEnded(id);
  }

  return (
    <div className="px-4 pt-4 pb-6 space-y-3">
      <div className="px-1">
        <p className="eyebrow">{new Date(now).toLocaleDateString([], { weekday: 'long' })}</p>
        <h1 className="text-[26px] font-bold tracking-tight leading-tight">
          {new Date(now).toLocaleDateString([], { month: 'long', day: 'numeric' })}
        </h1>
      </div>

      {/* Timer */}
      <Card className="flex flex-col items-center pt-6 pb-5">
        {cur && hours !== null ? (
          <>
            <TimerRing hours={hours} goalH={cur.goalH}>
              <p className="eyebrow">{hours >= cur.goalH ? 'Goal reached' : 'Fasting'}</p>
              <p className="text-[40px] font-bold tabular leading-none mt-1">{formatDuration(now - cur.start, true)}</p>
              <p className="text-[13px] text-muted-fg mt-1.5">
                {hours >= cur.goalH
                  ? `+${formatDuration(now - goalAt(cur))} past ${formatHours(cur.goalH)}`
                  : `${formatDuration(goalAt(cur) - now)} left of ${formatHours(cur.goalH)}`}
              </p>
            </TimerRing>
            <p className="text-[14px] text-muted-fg mt-3 text-center">
              Started {fmtWhen(cur.start, now)} · Eat at {fmtWhen(goalAt(cur), now)}
            </p>
            <div className="flex gap-2 w-full mt-4">
              <button onClick={() => setEditing(cur)}
                className="flex items-center justify-center gap-1.5 px-4 bg-muted rounded-xl font-medium text-[15px]">
                <LuPencil size={15} /> Edit
              </button>
              <button onClick={handleEnd}
                className={`flex-1 rounded-xl py-3.5 font-semibold text-[16px] ${hours >= cur.goalH ? 'bg-good text-white' : 'bg-secondary text-secondary-fg'}`}>
                End fast
              </button>
            </div>
          </>
        ) : (
          <>
            <TimerRing hours={0} goalH={planHours(s)}>
              <p className="eyebrow">Eating window</p>
              <p className="text-[34px] font-bold tabular leading-none mt-1">
                {last?.end ? formatDuration(now - last.end) : '–'}
              </p>
              <p className="text-[13px] text-muted-fg mt-1.5">{last?.end ? 'since your last fast' : 'No fasts yet'}</p>
            </TimerRing>
            <p className="text-[14px] text-muted-fg mt-3">
              Next {formatHours(planHours(s))} fast usually starts {fmtWhen(nextStartAt(s.usualStart, now), now)}
            </p>
            <button onClick={() => startFast()}
              className="w-full mt-4 bg-primary text-primary-fg rounded-xl py-3.5 font-semibold text-[16px]">
              Start fast
            </button>
            <button onClick={() => setStartEarlier(true)} className="mt-2 text-[14px] text-primary font-medium py-1">
              I started earlier
            </button>
          </>
        )}
      </Card>

      {/* Stage */}
      {hours !== null && <StageCard hours={hours} onOpen={setStageOpen} />}

      {/* Streak + week */}
      <Card>
        <div className="flex items-center gap-3">
          <LuFlame size={30} className={days ? 'text-primary' : 'text-muted-fg'} />
          <div className="flex-1">
            <p className="text-[22px] font-bold leading-none">{days}</p>
            <p className="text-[13px] text-muted-fg mt-0.5">day streak</p>
          </div>
          <div className="flex gap-1.5">
            {week.map(d => (
              <div key={d.day} className="flex flex-col items-center gap-1">
                <span className={`w-3.5 h-3.5 rounded-full ${d.status === 'done' ? 'bg-primary' : d.status === 'short' ? 'bg-warn/70' : 'bg-muted border border-border'}`} />
                <span className="text-[9px] text-muted-fg">{new Date(d.day + 'T12:00').toLocaleDateString([], { weekday: 'narrow' })}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Weight */}
      <button onClick={() => onNavigate('weight')} className="w-full text-left">
        <Card title="Weight" right={<LuChevronRight className="text-muted-fg" />}>
          {latestW ? (
            <div className="flex items-baseline gap-3">
              <p className="text-[22px] font-bold tabular">{toUnit(latestW.kg, s.unit).toFixed(1)} <span className="text-[14px] font-medium text-muted-fg">{s.unit}</span></p>
              {change30 !== null && (
                <p className={`text-[14px] font-medium ${change30 <= 0 ? 'text-good' : 'text-muted-fg'}`}>
                  {change30 > 0 ? '+' : ''}{toUnit(change30, s.unit).toFixed(1)} {s.unit} in 30 days
                </p>
              )}
            </div>
          ) : <p className="text-[14px] text-muted-fg">Log your weight to see your trend.</p>}
        </Card>
      </button>

      {/* Recent */}
      {fasts.some(f => f.end !== null) && (
        <Card title="Recent fasts" right={<button onClick={() => onNavigate('history')} className="text-[13px] text-primary font-medium">See all</button>}>
          <ul className="divide-y divide-border">
            {fasts.filter(f => f.end !== null).slice(0, 4).map(f => (
              <li key={f.id}>
                <button onClick={() => setEditing(f)} className="w-full flex items-center py-2.5 text-left">
                  <span className="flex-1 text-[15px]">{fmtDay(f.end!)}</span>
                  <span className="tabular text-[15px] font-medium mr-3">{formatHours(fastHours(f))}</span>
                  {isComplete(f)
                    ? <span className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center"><LuCheck size={14} strokeWidth={3} /></span>
                    : <span className="text-[12px] text-warn font-medium">short</span>}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {stageOpen && <StageSheet stage={stageOpen} hours={hours} onClose={() => setStageOpen(null)} />}
      {editing && (
        <FastSheet
          fast={editing} defaultGoal={planHours(s)}
          onSave={p => updateFast(editing.id, p)}
          onDelete={() => deleteFast(editing.id)}
          onClose={() => setEditing(null)}
        />
      )}
      {startEarlier && <StartEarlierSheet onStart={t => startFast(t)} onClose={() => setStartEarlier(false)} />}
      {justEnded && state.fasts[justEnded] && (
        <EndedSheet
          fast={state.fasts[justEnded]} unit={s.unit} lastKg={latestW?.kg}
          onWeight={kg => addWeight(kg, Date.now(), justEnded)}
          onClose={() => setJustEnded(null)}
        />
      )}
    </div>
  );
}

function StageCard({ hours, onOpen }: { hours: number; onOpen: (s: Stage) => void }) {
  const st = stageAt(hours);
  const nx = nextStage(hours);
  return (
    <button onClick={() => onOpen(st)} className="w-full text-left">
      <Card title="Where you are" right={<LuChevronRight className="text-muted-fg" />}>
        <p className="text-[17px] font-semibold">{st.name}</p>
        <p className="text-[14px] text-muted-fg mt-0.5">{st.short}</p>
        {nx && (
          <p className="text-[13px] mt-2.5">
            <span className="text-muted-fg">Next: </span>
            <span className="font-medium">{nx.name}</span>
            <span className="text-muted-fg"> at about {nx.fromH}h ({formatDuration((nx.fromH - hours) * H)})</span>
          </p>
        )}
      </Card>
    </button>
  );
}

function StartEarlierSheet({ onStart, onClose }: { onStart: (t: number) => void; onClose: () => void }) {
  const [v, setV] = useState(toInput(Date.now() - H));
  const t = fromInput(v);
  const bad = !v || t > Date.now();
  return (
    <BottomSheet onClose={onClose}>
      <div className="px-5 pb-6 space-y-4">
        <h2 className="text-lg font-bold">When did you stop eating?</h2>
        <input type="datetime-local" value={v} onChange={e => setV(e.target.value)}
          className="w-full bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
        <button disabled={bad} onClick={() => { onStart(t); onClose(); }}
          className="w-full bg-primary text-primary-fg font-semibold rounded-xl py-3 disabled:opacity-40">
          Start from {bad ? '…' : fmtWhen(t)}
        </button>
      </div>
    </BottomSheet>
  );
}

function EndedSheet({ fast, unit, lastKg, onWeight, onClose }: {
  fast: Fast; unit: 'kg' | 'lb'; lastKg?: number; onWeight: (kg: number) => void; onClose: () => void;
}) {
  const [w, setW] = useState(lastKg ? toUnit(lastKg, unit).toFixed(1) : '');
  const ok = isComplete(fast);
  return (
    <BottomSheet onClose={onClose}>
      <div className="px-5 pb-6 text-center">
        <p className="text-[44px] leading-none mt-2">{ok ? '🔥' : '👏'}</p>
        <h2 className="text-xl font-bold mt-3">{formatHours(fastHours(fast))} fast</h2>
        <p className="text-[14px] text-muted-fg mt-1">
          {ok ? `Goal of ${formatHours(fast.goalH)} reached. ${fmtLongDay(fast.end!)}.` : `Short of your ${formatHours(fast.goalH)} goal, and that's fine. Every fast counts.`}
        </p>
        <div className="mt-5 text-left">
          <span className="eyebrow">Log weight (optional)</span>
          <div className="flex gap-2 mt-1">
            <input type="number" inputMode="decimal" step="0.1" value={w} onChange={e => setW(e.target.value)}
              placeholder={unit} className="flex-1 bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
            <button disabled={!(Number(w) > 0)} onClick={() => { onWeight(fromUnit(Number(w), unit)); onClose(); }}
              className="px-5 bg-primary text-primary-fg rounded-xl font-semibold disabled:opacity-40">Save</button>
          </div>
        </div>
        <button onClick={onClose} className="mt-4 text-[15px] text-muted-fg font-medium py-1">Done</button>
      </div>
    </BottomSheet>
  );
}
