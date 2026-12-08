import { useState } from 'react';
import { LuShieldAlert } from 'react-icons/lu';
import { useAppStore } from '../store';
import { GUIDES } from '../content/guides';
import { PlanPicker } from './SettingsScreen';

// Three short steps: what this is, who shouldn't fast, pick a plan.
export default function OnboardingScreen() {
  const { state, updateSettings } = useAppStore();
  const [step, setStep] = useState(0);
  const safety = GUIDES.find(g => g.safety)!;
  const s = state.settings;

  return (
    <div className="min-h-[calc(100dvh+1px)] px-5 flex flex-col"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 40px)', paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)' }}>
      <div className="flex gap-1.5 mb-8">
        {[0, 1, 2].map(i => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-border'}`} />)}
      </div>

      {step === 0 && (
        <div className="flex-1">
          <img src="/icon-512.png" alt="" className="w-20 h-20 rounded-[22px]" />
          <h1 className="text-[30px] font-bold tracking-tight mt-6">Haste</h1>
          <p className="text-[16px] text-muted-fg mt-2 leading-relaxed">
            A fasting timer that tells you when you can eat, keeps your streak, tracks your weight, and explains what's going on in your body, with the studies behind it.
          </p>
        </div>
      )}

      {step === 1 && (
        <div className="flex-1">
          <LuShieldAlert size={34} className="text-warn" />
          <h1 className="text-[24px] font-bold tracking-tight mt-3">{safety.title}</h1>
          <div className="mt-3 space-y-2 text-[15px] leading-relaxed">
            {safety.body.map(l => l.startsWith('- ')
              ? <p key={l} className="pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-muted-fg">{l.slice(2)}</p>
              : <p key={l}>{l}</p>)}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex-1">
          <h1 className="text-[24px] font-bold tracking-tight">Pick a plan</h1>
          <p className="text-[14px] text-muted-fg mt-1 mb-4">New to fasting? 14:10 or 16:8. You can change this any time.</p>
          <PlanPicker s={s} update={updateSettings} />
          <label className="flex items-center justify-between mt-4 bg-card border border-border rounded-2xl px-4 py-3">
            <span className="text-[15px]">I usually stop eating at</span>
            <input type="time" value={s.usualStart} onChange={e => updateSettings({ usualStart: e.target.value })}
              className="bg-muted rounded-lg px-2 py-1 text-[16px]" />
          </label>
        </div>
      )}

      <button
        onClick={() => (step < 2 ? setStep(step + 1) : updateSettings({ onboardingDone: true }))}
        className="mt-8 w-full bg-primary text-primary-fg rounded-xl py-3.5 font-semibold text-[16px]">
        {step === 0 ? 'Get started' : step === 1 ? 'I understand' : 'Done'}
      </button>
    </div>
  );
}
