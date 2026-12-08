// Short how-to guides. Paragraphs are plain strings; a line starting with
// "- " renders as a bullet.

export interface Guide {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  body: string[];
  sources?: string[]; // study ids
  safety?: boolean;
}

export const GUIDES: Guide[] = [
  {
    id: 'who-shouldnt', title: "Who shouldn't fast", minutes: 2, safety: true,
    summary: 'Check this before you start.',
    body: [
      'Intermittent fasting is safe for most healthy adults, but some people should not do it, or only with a doctor involved:',
      '- Pregnant or breastfeeding',
      '- Under 18',
      '- A history of an eating disorder, or a difficult relationship with food',
      '- Type 1 diabetes, or type 2 diabetes treated with insulin or sulfonylureas (fasting can cause dangerous lows)',
      '- Taking medication that has to be taken with food, or that affects blood pressure or blood sugar',
      '- Underweight, frail, or recovering from illness or surgery',
      'Stop the fast and eat if you feel faint, dizzy, confused, have heart palpitations, or feel unwell beyond ordinary hunger.',
      'This app is a tracker, not medical advice.',
    ],
    sources: ['varady2022'],
  },
  {
    id: 'getting-started', title: 'Getting started', minutes: 3,
    summary: 'Ease in over a couple of weeks.',
    body: [
      'Start with a 12- or 14-hour fast: finish dinner, skip late-night snacks, and push breakfast a little later. Most of those hours happen while you sleep.',
      'Once that feels easy, move to 16:8. A common window is 12 PM to 8 PM, but earlier windows (for example 8 AM to 4 PM) have slightly better results in trials, if your life allows them.',
      'The first week or two is the hardest. Hunger tends to come in waves at your usual meal times and passes in 15 to 20 minutes. Headaches and irritability usually fade as you adapt.',
      'Consistency beats length. A 14-hour fast you keep every day does more than an 18-hour fast you abandon.',
    ],
    sources: ['jamshed2022', 'varady2022'],
  },
  {
    id: 'choosing-plan', title: 'Choosing a plan', minutes: 2,
    summary: '14:10, 16:8, 18:6, 20:4 or OMAD.',
    body: [
      '- 14:10: an easy way in. Mostly cuts late-night eating.',
      '- 16:8: the most studied daily pattern.',
      '- 18:6 and 20:4: tighter windows, usually two meals. Harder to get enough protein.',
      '- OMAD (one meal a day): very hard to eat enough protein and nutrients in one sitting. Not a good default.',
      'In trials, the eating window mainly works by helping people eat less overall. When calories are matched, the window adds little for weight loss, so choose the one you can keep.',
    ],
    sources: ['liu2022', 'lin2023', 'trepanowski2017'],
  },
  {
    id: 'what-breaks', title: 'What breaks a fast', minutes: 2,
    summary: 'Water, black coffee and plain tea are fine.',
    body: [
      'Fine during a fast:',
      '- Water, sparkling water',
      '- Black coffee and plain tea (no milk or sugar)',
      '- Electrolytes without sugar (salt, potassium, magnesium)',
      'Breaks it (any meaningful calories):',
      '- Milk or cream in coffee, sugar, juice, bone broth, protein shakes',
      'Grey areas: diet drinks and sweeteners have no calories, but some people find they make hunger worse. A splash of milk is a few calories and is unlikely to matter much for weight, but strict fasters avoid it.',
    ],
  },
  {
    id: 'breaking', title: 'Breaking your fast', minutes: 2,
    summary: 'Eat a normal meal, lead with protein.',
    body: [
      'After a 16 to 20 hour fast you can eat a normal meal. There is no need for special "refeeding" foods.',
      'Lead with protein and vegetables. In the TREAT trial, people doing 16:8 without guidance lost a surprising share of muscle, so aim for protein at every meal in your window (roughly 1.2 to 1.6 g per kg of body weight per day is a common target) and keep up strength training.',
      'Avoid turning the first meal into a binge. If you find yourself overeating at the end of every fast, try a shorter fast or an earlier window.',
      'After multi-day fasts, refeeding should be gentler and, past a few days, medically supervised.',
    ],
    sources: ['lowe2020'],
  },
  {
    id: 'hunger', title: 'Handling hunger', minutes: 2,
    summary: 'It comes in waves, and it passes.',
    body: [
      'Hunger follows your habits: it peaks around the times you normally eat, then fades. Waiting 20 minutes usually works.',
      '- Drink water or sparkling water, or black coffee or tea',
      '- Get busy: a walk is the best distraction',
      '- Sleep well; short sleep makes hunger much worse',
      '- Eat enough protein and fibre in your window so you start the fast full',
      'Feeling faint, shaky or unwell is not ordinary hunger. Eat something.',
    ],
  },
  {
    id: 'electrolytes', title: 'Electrolytes', minutes: 1,
    summary: 'Mostly for longer fasts.',
    body: [
      'For daily 16:8 most people get enough salt and potassium from their meals.',
      'For fasts over 24 hours, headaches, dizziness and cramps are often low sodium. A pinch of salt in water, or a sugar-free electrolyte drink, usually helps.',
      'If you have high blood pressure, kidney disease or a heart condition, ask your doctor before adding salt or potassium.',
    ],
  },
  {
    id: 'exercise', title: 'Exercise and fasting', minutes: 2,
    summary: 'Keep training; time your protein.',
    body: [
      'Light exercise (walking, easy cardio) is fine while fasted and may help the switch to fat burning.',
      'For hard or strength training, many people feel better training near or inside their eating window, then eating a protein-rich meal afterwards.',
      'Strength training matters more when fasting, because fasting plus calorie loss can cost muscle.',
    ],
    sources: ['lowe2020', 'anton2018'],
  },
];

export interface Reading { title: string; by: string; url: string; note: string; kind: 'Article' | 'Book' }

export const READING: Reading[] = [
  { kind: 'Article', title: 'Intermittent fasting: what is it, and how does it work?', by: 'Johns Hopkins Medicine',
    url: 'https://www.hopkinsmedicine.org/health/wellness-and-prevention/intermittent-fasting-what-is-it-and-how-does-it-work',
    note: "A short, balanced overview from Mark Mattson's institution." },
  { kind: 'Article', title: 'Intermittent fasting: Surprising update', by: 'Harvard Health Publishing',
    url: 'https://www.health.harvard.edu/blog/intermittent-fasting-surprising-update-2018062914156',
    note: 'Why meal timing, and eating earlier in the day, may matter.' },
  { kind: 'Article', title: 'Intermittent fasting', by: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Intermittent_fasting',
    note: 'A decent map of the research, with links to the primary studies.' },
  { kind: 'Book', title: 'The Intermittent Fasting Revolution', by: 'Mark Mattson (2022)',
    url: 'https://openlibrary.org/search?q=The+Intermittent+Fasting+Revolution+Mattson',
    note: "The neuroscientist behind much of the research explains the science, including the metabolic switch." },
  { kind: 'Book', title: 'The Every-Other-Day Diet', by: 'Krista Varady (2013)',
    url: 'https://openlibrary.org/search?q=The+Every-Other-Day+Diet+Varady',
    note: 'From the researcher who led many of the alternate-day fasting trials.' },
];
