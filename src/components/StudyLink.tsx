import { LuExternalLink } from 'react-icons/lu';
import { studyById, type Study } from '../content/studies';

export function StudyCard({ s, full = false }: { s: Study; full?: boolean }) {
  return (
    <a href={`https://doi.org/${s.doi}`} target="_blank" rel="noreferrer"
      className="block bg-muted/60 rounded-xl px-3.5 py-3 active:opacity-70">
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold leading-snug">{s.title}</p>
          <p className="text-[12px] text-muted-fg mt-0.5">{s.authors} · {s.journal} {s.year} · {s.kind}</p>
        </div>
        <LuExternalLink className="shrink-0 mt-0.5 text-muted-fg" size={15} />
      </div>
      {full && (
        <div className="mt-2.5 space-y-1.5 text-[13.5px] leading-relaxed">
          <p><span className="font-semibold">Who: </span>{s.who}</p>
          <p><span className="font-semibold">Found: </span>{s.found}</p>
          <p className="text-muted-fg"><span className="font-semibold">But: </span>{s.caveat}</p>
        </div>
      )}
    </a>
  );
}

export default function StudyLink({ id }: { id: string }) {
  const s = studyById(id);
  return s ? <StudyCard s={s} /> : null;
}
