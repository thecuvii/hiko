// Eligibility only, never layout: a link ranks among movers from 50 clicks a week, a compare table row
// needs 30 clicks in the selected range or its baseline, and a headline total shows its change against the
// span before once either span has 20 clicks. Counts, not rates, decide how noisy a change is, so one
// threshold holds for every span.
export const analyticsThresholds = {
  moverWeeklyClicks: 50,
  compareRowClicks: 30,
  headlineChangeClicks: 20,
} as const
