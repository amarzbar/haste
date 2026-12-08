import { useState } from 'react';
import { useAppStore, toUnit, fromUnit, type WeightEntry } from '../store';
import { trend, changeOver } from '../lib/weight';
import { fmtDay, toInput, fromInput } from '../lib/time';
import Card from '../components/Card';
import BottomSheet from '../components/BottomSheet';

const D = 86_400_000;
const RANGES = [{ id: 30, label: '30d' }, { id: 90, label: '90d' }, { id: 365, label: '1y' }, { id: 0, label: 'All' }];

export default function WeightScreen() {
  const { state, weights, addWeight, updateWeight, deleteWeight } = useAppStore();
  const unit = state.settings.unit;
  const goalKg = state.settings.goalKg;
  const [input, setInput] = useState('');
  const [range, setRange] = useState(90);
  const [editing, setEditing] = useState<WeightEntry | null>(null);

  const all = trend(weights);
  const now = Date.now();
  const shown = range ? all.filter(p => p.at >= now - range * D) : all;
  const latest = all[all.length - 1];
  const ch = changeOver(weights, range || 3650, now);
  const h = state.settings.heightCm;
  const bmi = latest && h ? latest.avg / (h / 100) ** 2 : null;
  const fmt = (kg: number) => toUnit(kg, unit).toFixed(1);

  function save() {
    const v = Number(input);
    if (!(v > 0)) return;
    addWeight(fromUnit(v, unit));
    setInput('');
  }

  return (
    <div className="px-4 pt-4 pb-6 space-y-3">
      <Card title="Log weight">
        <div className="flex gap-2">
          <input type="number" inputMode="decimal" step="0.1" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && save()}
            placeholder={latest ? fmt(latest.kg) : unit}
            className="flex-1 bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
          <span className="self-center text-muted-fg text-[15px] w-6">{unit}</span>
          <button onClick={save} disabled={!(Number(input) > 0)}
            className="px-5 bg-primary text-primary-fg rounded-xl font-semibold disabled:opacity-40">Save</button>
        </div>
        <p className="text-[12.5px] text-muted-fg mt-2">Same time each day (first thing in the morning) gives the cleanest trend.</p>
      </Card>

      {latest && (
        <div className="grid grid-cols-3 gap-2">
          {[
            [fmt(latest.avg), `trend ${unit}`],
            [ch === null ? '–' : `${ch > 0 ? '+' : ''}${toUnit(ch, unit).toFixed(1)}`, range ? `change ${RANGES.find(r => r.id === range)!.label}` : 'change, all'],
            bmi ? [bmi.toFixed(1), 'BMI'] : goalKg ? [fmt(latest.avg - goalKg), `${unit} to goal`] : [String(weights.length), 'entries'],
          ].map(([v, l]) => (
            <div key={l} className="bg-card border border-border rounded-2xl py-3 text-center">
              <p className="text-[18px] font-bold tabular">{v}</p>
              <p className="text-[10.5px] text-muted-fg uppercase tracking-wide mt-0.5">{l}</p>
            </div>
          ))}
        </div>
      )}

      <Card
        title="Trend"
        right={
          <div className="flex bg-muted rounded-lg p-0.5">
            {RANGES.map(r => (
              <button key={r.id} onClick={() => setRange(r.id)}
                className={`px-2.5 py-1 text-[12px] rounded-md font-medium ${range === r.id ? 'bg-card shadow-sm' : 'text-muted-fg'}`}>{r.label}</button>
            ))}
          </div>
        }
      >
        {shown.length < 2
          ? <p className="text-[14px] text-muted-fg py-6 text-center">Log a couple of weigh-ins to see the chart.</p>
          : <Chart points={shown} unit={unit} goalKg={goalKg} />}
      </Card>

      {weights.length > 0 && (
        <Card title="Entries">
          <ul className="divide-y divide-border">
            {weights.slice(0, 60).map(w => (
              <li key={w.id}>
                <button onClick={() => setEditing(w)} className="w-full flex items-center py-2.5 text-left">
                  <span className="flex-1 text-[15px]">{fmtDay(w.at)}</span>
                  {w.fastId && <span className="text-[11px] text-muted-fg mr-3">after fast</span>}
                  <span className="tabular text-[15px] font-semibold">{fmt(w.kg)} {unit}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {editing && (
        <EditWeight entry={editing} unit={unit}
          onSave={p => updateWeight(editing.id, p)} onDelete={() => deleteWeight(editing.id)}
          onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

// Daily weigh-ins as dots, the 7-day trend as a line, the goal as a dashed rule.
function Chart({ points, unit, goalKg }: { points: { at: number; kg: number; avg: number }[]; unit: 'kg' | 'lb'; goalKg: number | null }) {
  const W = 340, Hh = 170, pad = { l: 34, r: 8, t: 10, b: 20 };
  // Scale to the weigh-ins; a distant goal would flatten the trend into a line,
  // so it is only drawn when it falls inside (or near) the data's range.
  const vals = points.flatMap(p => [p.kg, p.avg]);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const span = Math.max(hi - lo, 1);
  if (goalKg && goalKg >= lo - span * 0.5 && goalKg <= hi + span * 0.5) { lo = Math.min(lo, goalKg); hi = Math.max(hi, goalKg); }
  const goalInView = !!goalKg && goalKg >= lo && goalKg <= hi;
  lo -= span * 0.1; hi += span * 0.1;
  const t0 = points[0].at, t1 = points[points.length - 1].at || t0 + 1;
  const x = (t: number) => pad.l + ((t - t0) / Math.max(t1 - t0, 1)) * (W - pad.l - pad.r);
  const y = (kg: number) => pad.t + (1 - (kg - lo) / (hi - lo)) * (Hh - pad.t - pad.b);
  const ticks = [lo + (hi - lo) * 0.15, (lo + hi) / 2, hi - (hi - lo) * 0.15];
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.at).toFixed(1)},${y(p.avg).toFixed(1)}`).join('');

  return (
    <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full h-auto" role="img" aria-label="Weight trend chart">
      {ticks.map(t => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
          <text x={pad.l - 5} y={y(t) + 3.5} textAnchor="end" fontSize={10} fill="var(--muted-fg)">{toUnit(t, unit).toFixed(toUnit(hi - lo, unit) < 6 ? 1 : 0)}</text>
        </g>
      ))}
      {goalKg && goalInView && <line x1={pad.l} x2={W - pad.r} y1={y(goalKg)} y2={y(goalKg)} stroke="var(--good)" strokeDasharray="4 4" strokeWidth={1.5} />}
      {points.map(p => <circle key={p.at} cx={x(p.at)} cy={y(p.kg)} r={2.6} fill="var(--muted-fg)" opacity={0.55} />)}
      <path d={line} fill="none" stroke="var(--primary)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {goalKg && !goalInView && (
        <text x={W - pad.r} y={pad.t + 2} textAnchor="end" fontSize={10} fill="var(--good)">goal {toUnit(goalKg, unit).toFixed(1)} {unit} {goalKg < lo ? '↓' : '↑'}</text>
      )}
      <text x={pad.l} y={Hh - 4} fontSize={10} fill="var(--muted-fg)">{fmtDay(t0)}</text>
      <text x={W - pad.r} y={Hh - 4} fontSize={10} fill="var(--muted-fg)" textAnchor="end">{fmtDay(t1)}</text>
    </svg>
  );
}

function EditWeight({ entry, unit, onSave, onDelete, onClose }: {
  entry: WeightEntry; unit: 'kg' | 'lb'; onSave: (p: Partial<WeightEntry>) => void; onDelete: () => void; onClose: () => void;
}) {
  const [v, setV] = useState(toUnit(entry.kg, unit).toFixed(1));
  const [at, setAt] = useState(toInput(entry.at));
  return (
    <BottomSheet onClose={onClose}>
      <div className="px-5 pb-6 space-y-4">
        <h2 className="text-lg font-bold">Edit weigh-in</h2>
        <input type="number" inputMode="decimal" step="0.1" value={v} onChange={e => setV(e.target.value)}
          className="w-full bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
        <input type="datetime-local" value={at} onChange={e => setAt(e.target.value)}
          className="w-full bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
        <button disabled={!(Number(v) > 0) || !at}
          onClick={() => { onSave({ kg: fromUnit(Number(v), unit), at: fromInput(at) }); onClose(); }}
          className="w-full bg-primary text-primary-fg font-semibold rounded-xl py-3 disabled:opacity-40">Save</button>
        <button onClick={() => { onDelete(); onClose(); }} className="w-full text-destructive font-medium py-2">Delete</button>
      </div>
    </BottomSheet>
  );
}
