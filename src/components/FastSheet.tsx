import { useState } from 'react';
import BottomSheet from './BottomSheet';
import { type Fast, fastHours, formatHours } from '../lib/fasting';
import { toInput, fromInput } from '../lib/time';

// Edit a fast's times, goal and note, or delete it. Also used to add a past
// fast (fast === null).
export default function FastSheet({ fast, defaultGoal, onSave, onDelete, onClose }: {
  fast: Fast | null;
  defaultGoal: number;
  onSave: (patch: Omit<Fast, 'id'>) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const now = Date.now();
  const [start, setStart] = useState(toInput(fast?.start ?? now - defaultGoal * 3_600_000));
  const [end, setEnd] = useState(fast ? (fast.end ? toInput(fast.end) : '') : toInput(now));
  const [goalH, setGoalH] = useState(fast?.goalH ?? defaultGoal);
  const [note, setNote] = useState(fast?.note ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const s = fromInput(start), e = end ? fromInput(end) : null;
  const error = !start ? 'Pick a start time' : s > Date.now() ? "Start can't be in the future"
    : e !== null && e <= s ? 'End must be after start' : e !== null && e > Date.now() ? "End can't be in the future" : null;
  const running = fast !== null && fast.end === null;

  return (
    <BottomSheet onClose={onClose}>
      <div className="px-5 pb-6 space-y-4">
        <h2 className="text-lg font-bold">{fast ? (running ? 'Edit current fast' : 'Edit fast') : 'Add a past fast'}</h2>
        <label className="block">
          <span className="eyebrow">Started</span>
          <input type="datetime-local" value={start} onChange={ev => setStart(ev.target.value)}
            className="mt-1 w-full bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
        </label>
        {!running && (
          <label className="block">
            <span className="eyebrow">Ended</span>
            <input type="datetime-local" value={end} onChange={ev => setEnd(ev.target.value)}
              className="mt-1 w-full bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
          </label>
        )}
        <label className="block">
          <span className="eyebrow">Goal (hours)</span>
          <input type="number" inputMode="decimal" min={1} max={168} step={0.5} value={goalH}
            onChange={ev => setGoalH(Number(ev.target.value))}
            className="mt-1 w-full bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
        </label>
        <label className="block">
          <span className="eyebrow">Note</span>
          <input value={note} onChange={ev => setNote(ev.target.value)} placeholder="How did it go?"
            className="mt-1 w-full bg-muted rounded-xl px-3 py-2.5 text-[16px]" />
        </label>
        {e !== null && !error && (
          <p className="text-[14px] text-muted-fg">Length: {formatHours(fastHours({ id: '', start: s, end: e, goalH }))}</p>
        )}
        {error && <p className="text-[14px] text-destructive">{error}</p>}
        <button
          disabled={!!error || !(goalH > 0)}
          onClick={() => { onSave({ start: s, end: running ? null : e, goalH, ...(note ? { note } : {}) }); onClose(); }}
          className="w-full bg-primary text-primary-fg font-semibold rounded-xl py-3 disabled:opacity-40"
        >Save</button>
        {onDelete && (confirmDelete ? (
          <div className="flex gap-2">
            <button onClick={() => setConfirmDelete(false)} className="flex-1 bg-muted rounded-xl py-3 font-medium">Keep it</button>
            <button onClick={() => { onDelete(); onClose(); }} className="flex-1 bg-destructive text-white rounded-xl py-3 font-semibold">Delete fast</button>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)} className="w-full text-destructive font-medium py-2">Delete</button>
        ))}
      </div>
    </BottomSheet>
  );
}
