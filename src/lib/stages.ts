// What is roughly going on in the body at each point of a fast. The hour
// marks are approximate and vary a lot between people (what you last ate,
// how active you are, body composition), so the app always says "around".

export interface Stage {
  id: string;
  fromH: number;
  name: string;
  short: string;   // one line for the timer card
  detail: string;  // the explainer sheet
  sources: string[]; // study ids in src/content/studies.ts
}

export const STAGES: Stage[] = [
  {
    id: 'fed', fromH: 0, name: 'Digesting',
    short: 'Running on your last meal',
    detail: 'For the first few hours your body is still absorbing your last meal. Blood sugar and insulin are up, and spare glucose is being stored as glycogen in the liver and muscles.',
    sources: ['cahill2006'],
  },
  {
    id: 'postabsorptive', fromH: 4, name: 'Using stored glucose',
    short: 'Liver glycogen keeps blood sugar steady',
    detail: 'Digestion is mostly done and insulin falls. The liver releases its stored glycogen to keep blood sugar steady, and it also starts making new glucose. Fat burning begins to pick up as insulin drops.',
    sources: ['rothman1991', 'cahill2006'],
  },
  {
    id: 'switch', fromH: 12, name: 'Metabolic switch',
    short: 'Shifting toward fat for fuel',
    detail: 'As liver glycogen runs lower, the body leans more on fat. Fatty acids are released from fat stores and the liver starts turning some into ketones. For many people this begins somewhere between 12 and 24 hours, earlier if you exercised and later after a large carbohydrate meal.',
    sources: ['anton2018', 'decabo2019'],
  },
  {
    id: 'ketosis', fromH: 18, name: 'Ketones rising',
    short: 'Ketones climbing as a fuel',
    detail: 'Ketone levels keep rising and become a meaningful fuel for the brain and muscles. Levels at this point are usually still low (light ketosis); they rise much further over two to three days of fasting.',
    sources: ['anton2018', 'cahill2006'],
  },
  {
    id: 'deep', fromH: 24, name: 'Deeper fast',
    short: 'Glucose now made almost entirely from scratch',
    detail: 'Past a day, nearly all blood sugar is newly made rather than drawn from glycogen, and ketones keep rising. Growth hormone pulses grow over multi-day fasts. Autophagy (cells recycling their own parts) rises in animal studies around 24 to 48 hours, but there is no good human measurement for when it starts, so treat claims of "autophagy at 16 hours" with doubt.',
    sources: ['rothman1991', 'ho1988', 'alirezaei2010'],
  },
  {
    id: 'extended', fromH: 48, name: 'Extended fast',
    short: 'Past 48h: talk to a doctor first',
    detail: 'Fasts beyond two days lead to substantial ketosis and are a different thing from daily intermittent fasting. Electrolytes matter, and anyone with a medical condition or on medication should only do this with a doctor\'s supervision.',
    sources: ['cahill2006'],
  },
];

export function stageAt(hours: number): Stage {
  let cur = STAGES[0];
  for (const s of STAGES) if (hours >= s.fromH) cur = s;
  return cur;
}

export function nextStage(hours: number): Stage | null {
  return STAGES.find(s => s.fromH > hours) ?? null;
}
