import { useMemo, useState } from 'react';
import { LuChevronLeft, LuChevronRight, LuPlus, LuCheck } from 'react-icons/lu';
import { useAppStore, planHours } from '../store';
import { dayKey, dayStatuses, fastHours, formatHours, isComplete, stats, streak, type Fast } from '../lib/fasting';
import { fmtDay, fmtTime } from '../lib/time';
import Card from '../components/Card';
import FastSheet from '../components/FastSheet';

export default function HistoryScreen() {
  const { state, fasts, updateFast, deleteFast, addFast } = useAppStore();
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [editing, setEditing] = useState<Fast | 'new' | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const finished = fasts.filter(f => f.end !== null);
  const st = stats(finished);
  const statuses = useMemo(() => dayStatuses(finished), [finished]);
  const best = useMemo(() => longestStreak(finished), [finished]);

  const cells = monthCells(month);
  const today = dayKey(Date.now());
  const list = selected ? finished.filter(f => dayKey(f.end!) === selected) : finished;

  return (
    <div className="px-4 pt-4 pb-6 space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {[
          [String(st.count), 'fasts'],
          [st.count ? formatHours(st.avgH) : '–', 'average'],
          [st.count ? formatHours(st.longestH) : '–', 'longest'],
          [`${streak(finished)}/${best}`, 'streak/best'],
        ].map(([v, l]) => (
          <div key={l} className="bg-card border border-border rounded-2xl py-3 text-center">
            <p className="text-[17px] font-bold tabular">{v}</p>
            <p className="text-[10.5px] text-muted-fg uppercase tracking-wide mt-0.5">{l}</p>
          </div>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <button aria-label="Previous month" onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted"><LuChevronLeft /></button>
          <p className="font-semibold">{month.toLocaleDateString([], { month: 'long', year: 'numeric' })}</p>
          <button aria-label="Next month" onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted"><LuChevronRight /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="text-[11px] text-muted-fg pb-1">{d}</span>)}
          {cells.map((c, i) => {
            if (!c) return <span key={i} />;
            const k = dayKey(c.getTime());
            const status = statuses.get(k);
            const sel = selected === k;
            return (
              <button key={i} onClick={() => setSelected(sel ? null : k)}
                className={[
                  'aspect-square rounded-full text-[13px] flex items-center justify-center tabular',
                  status === 'done' ? 'bg-primary text-primary-fg font-semibold'
                    : status === 'short' ? 'bg-warn/25 text-foreground' : 'text-foreground',
                  k === today && !status ? 'ring-1 ring-primary' : '',
                  sel ? 'ring-2 ring-offset-2 ring-offset-card ring-foreground' : '',
                ].join(' ')}>
                {c.getDate()}
              </button>
            );
          })}
        </div>
        <div className="flex gap-4 justify-center mt-3 text-[12px] text-muted-fg">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary" /> Goal met</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-warn/40" /> Short</span>
        </div>
      </Card>

      <Card
        title={selected ? fmtDay(new Date(selected + 'T12:00').getTime()) : 'All fasts'}
        right={
          <button onClick={() => setEditing('new')} className="flex items-center gap-1 text-[13px] text-primary font-medium">
            <LuPlus size={15} /> Add
          </button>
        }
      >
        {list.length === 0 ? (
          <p className="text-[14px] text-muted-fg">{selected ? 'No fasts ended this day.' : 'Your finished fasts will show up here.'}</p>
        ) : (
          <ul className="divide-y divide-border">
            {list.map(f => (
              <li key={f.id}>
                <button onClick={() => setEditing(f)} className="w-full flex items-center py-2.5 text-left gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-medium">{fmtDay(f.end!)}</p>
                    <p className="text-[12.5px] text-muted-fg truncate">
                      {fmtTime(f.start)} → {fmtTime(f.end!)} · goal {formatHours(f.goalH)}{f.note ? ` · ${f.note}` : ''}
                    </p>
                  </div>
                  <span className="tabular text-[15px] font-semibold">{formatHours(fastHours(f))}</span>
                  {isComplete(f)
                    ? <span className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center"><LuCheck size={14} strokeWidth={3} /></span>
                    : <span className="w-6 text-center text-[11px] text-warn font-semibold">–</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {editing && (
        <FastSheet
          fast={editing === 'new' ? null : editing}
          defaultGoal={planHours(state.settings)}
          onSave={p => (editing === 'new' ? addFast(p) : updateFast(editing.id, p))}
          onDelete={editing === 'new' ? undefined : () => deleteFast(editing.id)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function monthCells(first: Date): (Date | null)[] {
  const out: (Date | null)[] = Array(first.getDay()).fill(null);
  const n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= n; d++) out.push(new Date(first.getFullYear(), first.getMonth(), d));
  return out;
}

function longestStreak(fasts: Fast[]): number {
  const done = [...new Set(fasts.filter(isComplete).map(f => dayKey(f.end!)))].sort();
  let best = 0, run = 0, prev: number | null = null;
  for (const k of done) {
    const t = new Date(k + 'T12:00').getTime();
    run = prev !== null && Math.round((t - prev) / 86_400_000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}
