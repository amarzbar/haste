// The study library. Every DOI here was checked against Crossref on
// 2026-12-08 (title, first author, year and journal match). Summaries are
// written plainly and say what each study did NOT show, not only what it did.

export interface Study {
  id: string;
  title: string;
  authors: string;   // first author et al.
  journal: string;
  year: number;
  doi: string;
  kind: 'Review' | 'Randomized trial' | 'Physiology study' | 'Animal study';
  who: string;       // who was studied
  found: string;     // the main finding, plainly
  caveat: string;    // what it doesn't tell you
  tags: string[];
}

export const STUDIES: Study[] = [
  {
    id: 'decabo2019',
    title: 'Effects of Intermittent Fasting on Health, Aging, and Disease',
    authors: 'de Cabo R, Mattson MP', journal: 'New England Journal of Medicine', year: 2019,
    doi: '10.1056/NEJMra1905136', kind: 'Review',
    who: 'Review of animal and human research',
    found: 'Describes the "metabolic switch" from glucose to fat and ketones after liver glycogen runs low, and the cell-stress responses that follow. Animal studies show broad benefits; human trials show improvements in weight, insulin sensitivity and blood pressure.',
    caveat: 'Much of the evidence for longevity and disease effects is from animals. Human trials are short and mostly about weight and metabolic markers.',
    tags: ['overview', 'metabolic switch', 'ketones'],
  },
  {
    id: 'anton2018',
    title: 'Flipping the Metabolic Switch: Understanding and Applying the Health Benefits of Fasting',
    authors: 'Anton SD et al.', journal: 'Obesity', year: 2018,
    doi: '10.1002/oby.22065', kind: 'Review',
    who: 'Review of human and animal studies',
    found: 'Puts the switch to fat and ketone use at roughly 12 to 36 hours after the last meal, depending on how much glycogen you start with and how active you are. Ketones climb steadily over the first days of a fast.',
    caveat: 'The timing is a range, not a clock. A big carbohydrate dinner or a sedentary day pushes it later; exercise pulls it earlier.',
    tags: ['metabolic switch', 'ketones', 'stages'],
  },
  {
    id: 'cahill2006',
    title: 'Fuel Metabolism in Starvation',
    authors: 'Cahill GF Jr', journal: 'Annual Review of Nutrition', year: 2006,
    doi: '10.1146/annurev.nutr.26.061505.111258', kind: 'Review',
    who: 'Classic human fasting physiology, summarised by the researcher who measured much of it',
    found: 'Lays out the phases of fasting: glucose from the last meal, then liver glycogen, then gluconeogenesis and fat, then ketones becoming a major brain fuel over several days.',
    caveat: 'About prolonged fasting (days to weeks), not daily time-restricted eating.',
    tags: ['stages', 'ketones', 'physiology'],
  },
  {
    id: 'rothman1991',
    title: 'Quantitation of Hepatic Glycogenolysis and Gluconeogenesis in Fasting Humans with 13C NMR',
    authors: 'Rothman DL et al.', journal: 'Science', year: 1991,
    doi: '10.1126/science.1948033', kind: 'Physiology study',
    who: 'Healthy adults fasting up to about 68 hours, measured with MRI spectroscopy',
    found: 'Liver glycogen falls steadily after a meal. Even early in the fast, making new glucose (gluconeogenesis) supplies a large share of blood sugar, and by 40+ hours it supplies nearly all of it.',
    caveat: 'Small study. Shows the trend, not a precise hour when glycogen "runs out" for you.',
    tags: ['stages', 'glycogen'],
  },
  {
    id: 'ho1988',
    title: 'Fasting Enhances Growth Hormone Secretion and Amplifies the Complex Rhythms of Growth Hormone Secretion in Man',
    authors: 'Ho KY et al.', journal: 'Journal of Clinical Investigation', year: 1988,
    doi: '10.1172/JCI113450', kind: 'Physiology study',
    who: 'Healthy men fasting for several days',
    found: 'Growth hormone pulses became larger and more frequent during a multi-day fast.',
    caveat: 'Measured over days of fasting, not a 16-hour fast. Small group of men only.',
    tags: ['stages', 'hormones'],
  },
  {
    id: 'alirezaei2010',
    title: 'Short-term fasting induces profound neuronal autophagy',
    authors: 'Alirezaei M et al.', journal: 'Autophagy', year: 2010,
    doi: '10.4161/auto.6.6.12376', kind: 'Animal study',
    who: 'Mice fasted for 24 to 48 hours',
    found: 'Autophagy (cells recycling their own parts) rose markedly in neurons after 24 to 48 hours without food.',
    caveat: 'Mice have far faster metabolism than people. There is no reliable human measurement saying autophagy "starts at 16 hours"; that number is not from this or any solid study.',
    tags: ['stages', 'autophagy'],
  },
  {
    id: 'sutton2018',
    title: 'Early Time-Restricted Feeding Improves Insulin Sensitivity, Blood Pressure, and Oxidative Stress Even without Weight Loss in Men with Prediabetes',
    authors: 'Sutton EF et al.', journal: 'Cell Metabolism', year: 2018,
    doi: '10.1016/j.cmet.2018.04.010', kind: 'Randomized trial',
    who: '8 men with prediabetes, carefully fed so their weight stayed the same',
    found: 'Eating within 6 hours ending by mid-afternoon improved insulin sensitivity and blood pressure compared with a 12-hour window, even without weight loss.',
    caveat: 'Tiny trial with all food provided. Suggests meal timing matters, especially eating earlier in the day.',
    tags: ['timing', 'insulin', 'early eating'],
  },
  {
    id: 'jamshed2022',
    title: 'Effectiveness of Early Time-Restricted Eating for Weight Loss, Fat Loss, and Cardiometabolic Health in Adults With Obesity',
    authors: 'Jamshed H et al.', journal: 'JAMA Internal Medicine', year: 2022,
    doi: '10.1001/jamainternmed.2022.3050', kind: 'Randomized trial',
    who: '90 adults with obesity, 14 weeks, both groups also got weight-loss counselling',
    found: 'An 8-hour window ending by 3 PM led to a bit more weight loss (about 2.3 kg more) and better blood pressure and mood than eating over 12+ hours.',
    caveat: 'Both groups lost weight. The extra benefit was modest and needed an early window, which is hard for many schedules.',
    tags: ['weight', 'early eating', '16:8'],
  },
  {
    id: 'lowe2020',
    title: 'Effects of Time-Restricted Eating on Weight Loss and Other Metabolic Parameters in Women and Men With Overweight and Obesity: The TREAT Randomized Clinical Trial',
    authors: 'Lowe DA et al.', journal: 'JAMA Internal Medicine', year: 2020,
    doi: '10.1001/jamainternmed.2020.4153', kind: 'Randomized trial',
    who: '116 adults with overweight or obesity, 12 weeks, eating 12 PM to 8 PM with no other guidance',
    found: 'Weight loss with 16:8 was small and not clearly better than three meals a day. A larger share of the weight lost was lean (muscle) mass than expected.',
    caveat: 'No calorie or protein guidance. Suggests 16:8 alone isn\'t magic, and that protein and strength training matter while fasting.',
    tags: ['weight', '16:8', 'muscle'],
  },
  {
    id: 'liu2022',
    title: 'Calorie Restriction with or without Time-Restricted Eating in Weight Loss',
    authors: 'Liu D et al.', journal: 'New England Journal of Medicine', year: 2022,
    doi: '10.1056/NEJMoa2114833', kind: 'Randomized trial',
    who: '139 adults with obesity, 12 months, both groups on the same calorie target',
    found: 'Adding an 8 AM to 4 PM eating window to calorie restriction did not add weight loss over calorie restriction alone.',
    caveat: 'When calories are matched, timing added little for weight. The window may still help some people eat less without counting.',
    tags: ['weight', 'calories', '16:8'],
  },
  {
    id: 'lin2023',
    title: 'Time-Restricted Eating Without Calorie Counting for Weight Loss in a Racially Diverse Population',
    authors: 'Lin S et al.', journal: 'Annals of Internal Medicine', year: 2023,
    doi: '10.7326/M23-0052', kind: 'Randomized trial',
    who: '90 adults with obesity, 12 months',
    found: 'An 8-hour window (12 to 8 PM) with no calorie counting gave about the same weight loss as counting calories, with people naturally eating less.',
    caveat: 'Weight loss in both groups was modest. The window works mainly by making it easier to eat less.',
    tags: ['weight', '16:8', 'calories'],
  },
  {
    id: 'gabel2018',
    title: 'Effects of 8-hour time restricted feeding on body weight and metabolic disease risk factors in obese adults: A pilot study',
    authors: 'Gabel K et al.', journal: 'Nutrition and Healthy Aging', year: 2018,
    doi: '10.3233/NHA-170036', kind: 'Physiology study',
    who: '23 adults with obesity, 12 weeks, compared with past control data',
    found: 'Eating from 10 AM to 6 PM led to about 3% weight loss and lower blood pressure, mostly from eating around 350 fewer calories a day.',
    caveat: 'Pilot study with historical controls, not a true randomized trial.',
    tags: ['weight', '16:8'],
  },
  {
    id: 'trepanowski2017',
    title: 'Effect of Alternate-Day Fasting on Weight Loss, Weight Maintenance, and Cardioprotection Among Metabolically Healthy Obese Adults',
    authors: 'Trepanowski JF et al.', journal: 'JAMA Internal Medicine', year: 2017,
    doi: '10.1001/jamainternmed.2017.0936', kind: 'Randomized trial',
    who: '100 adults with obesity, 1 year',
    found: 'Alternate-day fasting gave similar weight loss to ordinary daily calorie restriction. More people dropped out of the fasting group.',
    caveat: 'Fasting was not better than plain calorie restriction. The plan you can stick to is the one that works.',
    tags: ['weight', 'alternate-day', 'adherence'],
  },
  {
    id: 'varady2022',
    title: 'Clinical application of intermittent fasting for weight loss: progress and future directions',
    authors: 'Varady KA et al.', journal: 'Nature Reviews Endocrinology', year: 2022,
    doi: '10.1038/s41574-022-00638-x', kind: 'Review',
    who: 'Review of human trials',
    found: 'Intermittent fasting typically gives 1 to 8% weight loss, similar to calorie restriction. It looks safe for most healthy adults; common early side effects (headache, irritability) fade within weeks.',
    caveat: 'Long-term and safety data in older adults, people with diabetes and other groups are still limited.',
    tags: ['overview', 'weight', 'safety'],
  },
];

export const studyById = (id: string) => STUDIES.find(s => s.id === id);
