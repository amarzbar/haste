import BottomSheet from './BottomSheet';
import StudyLink from './StudyLink';
import { STAGES, type Stage } from '../lib/stages';

export default function StageSheet({ stage, hours, onClose }: { stage: Stage; hours: number | null; onClose: () => void }) {
  return (
    <BottomSheet onClose={onClose}>
      <div className="px-5 pb-6">
        <p className="eyebrow">From about {stage.fromH}h</p>
        <h2 className="text-xl font-bold mt-1">{stage.name}</h2>
        <p className="mt-3 text-[15px] leading-relaxed">{stage.detail}</p>
        <p className="mt-3 text-[13px] text-muted-fg leading-relaxed">
          Hour marks are approximate. They shift with your last meal, activity and body, so treat them as a rough map.
        </p>

        <h3 className="eyebrow mt-5 mb-2">Sources</h3>
        <div className="space-y-2">{stage.sources.map(id => <StudyLink key={id} id={id} />)}</div>

        <h3 className="eyebrow mt-6 mb-2">All stages</h3>
        <ol className="space-y-1.5">
          {STAGES.map(s => {
            const cur = s.id === stage.id;
            const past = hours !== null && hours >= s.fromH && !cur;
            return (
              <li key={s.id} className={`flex items-center gap-3 text-[14px] ${cur ? 'font-semibold text-primary' : past ? 'text-foreground' : 'text-muted-fg'}`}>
                <span className="w-10 tabular text-right">{s.fromH}h</span>
                <span className={`w-2 h-2 rounded-full ${cur ? 'bg-primary' : past ? 'bg-foreground/60' : 'bg-border'}`} />
                <span>{s.name}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </BottomSheet>
  );
}
