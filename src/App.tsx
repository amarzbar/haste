import { useEffect, useState } from 'react';
import { LuSettings } from 'react-icons/lu';
import { useAppStore } from './store';
import { subscribeToPush } from './push';
import BottomNav, { type TabId } from './components/BottomNav';
import TodayScreen from './screens/TodayScreen';
import HistoryScreen from './screens/HistoryScreen';
import WeightScreen from './screens/WeightScreen';
import LearnScreen from './screens/LearnScreen';
import SettingsScreen from './screens/SettingsScreen';
import OnboardingScreen from './screens/OnboardingScreen';

const TITLES: Record<TabId, string> = { today: 'Haste', history: 'History', weight: 'Weight', learn: 'Learn' };
const BG: Record<string, { light: string; dark: string }> = {
  ember: { light: '#FAF6F1', dark: '#15110E' }, sunset: { light: '#FCF6F5', dark: '#1A0F12' },
  ocean: { light: '#F4F7FB', dark: '#0B131E' }, forest: { light: '#F7F7F2', dark: '#101410' },
  plum: { light: '#F8F5FB', dark: '#120D1C' },
};

export default function App() {
  const { state } = useAppStore();
  const s = state.settings;
  // The URL hash can pick the tab (/#history), e.g. from a notification link
  const [tab, setTab] = useState<TabId>(() => {
    const h = location.hash.slice(1);
    return h in TITLES ? (h as TabId) : 'today';
  });
  const [settings, setSettings] = useState(false);

  // Make sure this device's push subscription exists on the server whenever
  // notifications are meant to be on (subscriptions can lapse silently).
  useEffect(() => {
    if (s.notifications && typeof Notification !== 'undefined' && Notification.permission === 'granted') subscribeToPush();
  }, [s.notifications]);

  // Light/dark/OLED and palette on <html>, plus the status-bar colour
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', s.theme);
    const apply = (dark: boolean) => {
      root.classList.toggle('dark', dark);
      root.classList.toggle('oled', dark && s.oled);
      const bg = dark && s.oled ? '#000000' : (BG[s.theme] ?? BG.ember)[dark ? 'dark' : 'light'];
      document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', bg));
    };
    if (s.darkMode !== 'system') { apply(s.darkMode === 'dark'); return; }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    apply(mq.matches);
    const h = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, [s.darkMode, s.theme, s.oled]);

  // Each tab opens at the top
  useEffect(() => { window.scrollTo(0, 0); }, [tab, settings]);

  if (!s.onboardingDone) return <OnboardingScreen />;
  if (settings) return <SettingsScreen onBack={() => setSettings(false)} />;

  return (
    // The document scrolls; the header sticks and the tab bar is fixed over it.
    <div className="min-h-[calc(100dvh+1px)] bg-background">
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-4 bg-background/95 backdrop-blur border-b border-border"
        style={{ paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 12px) + var(--edge-ramp))', paddingBottom: 10 }}
      >
        <h1 className="text-[17px] font-bold tracking-tight">{TITLES[tab]}</h1>
        <button onClick={() => setSettings(true)} aria-label="Settings"
          className="w-9 h-9 flex items-center justify-center rounded-full text-muted-fg hover:bg-muted">
          <LuSettings size={20} />
        </button>
      </header>
      <main style={{ paddingBottom: 'calc(64px + env(safe-area-inset-bottom, 0px))' }}>
        {tab === 'today' && <TodayScreen onNavigate={setTab} />}
        {tab === 'history' && <HistoryScreen />}
        {tab === 'weight' && <WeightScreen />}
        {tab === 'learn' && <LearnScreen />}
      </main>
      <BottomNav active={tab} onSelect={setTab} />
    </div>
  );
}
