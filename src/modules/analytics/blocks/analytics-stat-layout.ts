const labelHeight = 36
const valueHeight = 34
const comparisonHeight = 40
const livelineHeight = 48

// Labels and comparisons hold two text lines; the value holds the display type's one-line box; the liveline
// sits under them. The card adds its padding and the gaps between them.
export const analyticsStatLayout = {
  labelHeight,
  valueHeight,
  comparisonHeight,
  livelineHeight,
  cardHeight: 32 + labelHeight + 4 + valueHeight + 8 + comparisonHeight + 8 + livelineHeight,
}
