import type { IconType } from 'react-icons';
import { LuTimer, LuCalendarDays, LuScale, LuBookOpen } from 'react-icons/lu';

export type TabId = 'today' | 'history' | 'weight' | 'learn';

const TABS: { id: TabId; label: string; icon: IconType }[] = [
  { id: 'today', label: 'Today', icon: LuTimer },
  { id: 'history', label: 'History', icon: LuCalendarDays },
  { id: 'weight', label: 'Weight', icon: LuScale },
  { id: 'learn', label: 'Learn', icon: LuBookOpen },
];

export default function BottomNav({ active, onSelect }: { active: TabId; onSelect: (t: TabId) => void }) {
  return (
    // Fixed over the scrolling document (the page itself scrolls, see index.css).
    <nav
      className="fixed bottom-0 inset-x-0 z-30 flex border-t border-border bg-card/95 backdrop-blur"
      style={{ paddingBottom: 'max(calc(env(safe-area-inset-bottom, 0px) - 18px), 4px)' }}
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const on = id === active;
        return (
          <button
            key={id}
            onClick={() => onSelect(id)}
            aria-current={on ? 'page' : undefined}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 pt-1.5 pb-0.5 min-h-[46px] ${on ? 'text-primary' : 'text-muted-fg'}`}
          >
            <Icon size={22} strokeWidth={on ? 2.3 : 1.8} />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
