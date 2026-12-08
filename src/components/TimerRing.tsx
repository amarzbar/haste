import type { ReactNode } from 'react';
import { STAGES } from '../lib/stages';

// The fasting ring: progress toward the goal, with a tick at each stage that
// falls inside the goal. Past the goal the ring stays full and turns green.
export default function TimerRing({ hours, goalH, size = 248, stroke = 14, children }: {
  hours: number; goalH: number; size?: number; stroke?: number; children?: ReactNode;
}) {
  const c = size / 2;
  const r = (size - stroke) / 2 - 6;
  const circ = 2 * Math.PI * r;
  const frac = goalH > 0 ? Math.min(hours / goalH, 1) : 0;
  const done = hours >= goalH && goalH > 0;
  const color = done ? 'var(--good)' : 'var(--primary)';
  const ticks = STAGES.filter(s => s.fromH > 0 && s.fromH < goalH);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden>
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - frac)} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s' }}
        />
        {ticks.map(s => {
          const a = (s.fromH / goalH) * 2 * Math.PI;
          const reached = hours >= s.fromH;
          const ri = r - stroke / 2 - 4, ro = r + stroke / 2 + 4;
          return (
            <line
              key={s.id}
              x1={c + ri * Math.cos(a)} y1={c + ri * Math.sin(a)}
              x2={c + ro * Math.cos(a)} y2={c + ro * Math.sin(a)}
              stroke={reached ? 'var(--card)' : 'var(--muted-fg)'} strokeWidth={2.5} strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}
