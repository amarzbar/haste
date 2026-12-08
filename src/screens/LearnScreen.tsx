import { useState } from 'react';
import { LuChevronRight, LuChevronLeft, LuExternalLink, LuShieldAlert } from 'react-icons/lu';
import { GUIDES, READING, type Guide } from '../content/guides';
import { STUDIES } from '../content/studies';
import { STAGES, type Stage } from '../lib/stages';
import { StudyCard } from '../components/StudyLink';
import StudyLink from '../components/StudyLink';
import StageSheet from '../components/StageSheet';
import Card from '../components/Card';

type Section = 'guides' | 'stages' | 'studies' | 'reading';
const SECTIONS: { id: Section; label: string }[] = [
  { id: 'guides', label: 'Guides' }, { id: 'stages', label: 'Stages' },
  { id: 'studies', label: 'Studies' }, { id: 'reading', label: 'Reading' },
];

export default function LearnScreen() {
  const [section, setSection] = useState<Section>('guides');
  const [guide, setGuide] = useState<Guide | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [tag, setTag] = useState<string | null>(null);

  if (guide) return <GuideView guide={guide} onBack={() => { setGuide(null); window.scrollTo(0, 0); }} />;

  const tags = [...new Set(STUDIES.flatMap(s => s.tags))].sort();
  const studies = tag ? STUDIES.filter(s => s.tags.includes(tag)) : STUDIES;

  return (
    <div className="px-4 pt-4 pb-6 space-y-3">
      <div className="flex bg-muted rounded-xl p-1">
        {SECTIONS.map(s => (
          <button key={s.id} onClick={() => setSection(s.id)}
            className={`flex-1 py-2 text-[13.5px] rounded-lg font-medium ${section === s.id ? 'bg-card shadow-sm' : 'text-muted-fg'}`}>
            {s.label}
          </button>
        ))}
      </div>

      {section === 'guides' && (
        <div className="space-y-2">
          {GUIDES.map(g => (
            <button key={g.id} onClick={() => { setGuide(g); window.scrollTo(0, 0); }}
              className={`w-full text-left flex items-center gap-3 rounded-2xl border p-4 ${g.safety ? 'bg-warn/10 border-warn/40' : 'bg-card border-border'}`}>
              {g.safety && <LuShieldAlert size={22} className="text-warn shrink-0" />}
              <div className="flex-1">
                <p className="font-semibold text-[15.5px]">{g.title}</p>
                <p className="text-[13px] text-muted-fg mt-0.5">{g.summary} · {g.minutes} min</p>
              </div>
              <LuChevronRight className="text-muted-fg" />
            </button>
          ))}
        </div>
      )}

      {section === 'stages' && (
        <>
          <p className="text-[13.5px] text-muted-fg px-1 leading-relaxed">
            A rough map of a fast. Hour marks vary a lot between people and are approximate. Tap a stage for what's happening and the evidence.
          </p>
          <Card>
            <ol className="relative">
              {STAGES.map((s, i) => (
                <li key={s.id}>
                  <button onClick={() => setStage(s)} className="w-full flex gap-3 text-left py-2.5">
                    <div className="flex flex-col items-center">
                      <span className="w-3 h-3 rounded-full bg-primary mt-1.5" />
                      {i < STAGES.length - 1 && <span className="w-px flex-1 bg-border mt-1" />}
                    </div>
                    <div className="flex-1 pb-1">
                      <p className="text-[12px] text-muted-fg tabular">~{s.fromH}h</p>
                      <p className="font-semibold text-[15px]">{s.name}</p>
                      <p className="text-[13px] text-muted-fg">{s.short}</p>
                    </div>
                    <LuChevronRight className="text-muted-fg self-center" />
                  </button>
                </li>
              ))}
            </ol>
          </Card>
        </>
      )}

      {section === 'studies' && (
        <>
          <p className="text-[13.5px] text-muted-fg px-1 leading-relaxed">
            Peer-reviewed studies, summarised plainly, with what each did <em>not</em> show. Tap to open the paper.
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-4 px-4">
            {[null, ...tags].map(t => (
              <button key={t ?? 'all'} onClick={() => setTag(t)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-[12.5px] font-medium border ${tag === t ? 'bg-primary text-primary-fg border-primary' : 'bg-card border-border text-muted-fg'}`}>
                {t ?? 'All'}
              </button>
            ))}
          </div>
          <div className="space-y-2">{studies.map(s => <StudyCard key={s.id} s={s} full />)}</div>
        </>
      )}

      {section === 'reading' && (
        <div className="space-y-2">
          {READING.map(r => (
            <a key={r.url} href={r.url} target="_blank" rel="noreferrer"
              className="flex gap-3 items-start bg-card border border-border rounded-2xl p-4 active:opacity-70">
              <div className="flex-1">
                <p className="eyebrow">{r.kind}</p>
                <p className="font-semibold text-[15px] mt-0.5">{r.title}</p>
                <p className="text-[12.5px] text-muted-fg">{r.by}</p>
                <p className="text-[13.5px] mt-1.5">{r.note}</p>
              </div>
              <LuExternalLink className="text-muted-fg mt-1" size={16} />
            </a>
          ))}
        </div>
      )}

      {stage && <StageSheet stage={stage} hours={null} onClose={() => setStage(null)} />}
    </div>
  );
}

function GuideView({ guide, onBack }: { guide: Guide; onBack: () => void }) {
  return (
    <article className="px-4 pt-3 pb-6 subpage">
      <button onClick={onBack} className="flex items-center gap-1 text-primary font-medium text-[15px] -ml-1 py-1">
        <LuChevronLeft size={18} /> Learn
      </button>
      <h1 className="text-[24px] font-bold tracking-tight mt-2">{guide.title}</h1>
      <p className="text-[13px] text-muted-fg">{guide.minutes} min read</p>
      <div className="mt-4 space-y-3 text-[15.5px] leading-relaxed">
        {groupBullets(guide.body).map((b, i) => Array.isArray(b)
          ? <ul key={i} className="list-disc pl-5 space-y-1">{b.map(x => <li key={x}>{x}</li>)}</ul>
          : <p key={i}>{b}</p>)}
      </div>
      {guide.sources && (
        <>
          <h2 className="eyebrow mt-6 mb-2">Evidence</h2>
          <div className="space-y-2">{guide.sources.map(id => <StudyLink key={id} id={id} />)}</div>
        </>
      )}
    </article>
  );
}

function groupBullets(lines: string[]): (string | string[])[] {
  const out: (string | string[])[] = [];
  for (const l of lines) {
    if (l.startsWith('- ')) {
      const last = out[out.length - 1];
      if (Array.isArray(last)) last.push(l.slice(2)); else out.push([l.slice(2)]);
    } else out.push(l);
  }
  return out;
}
