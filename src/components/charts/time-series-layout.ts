const plotHeight = 270 + 24 + 1
// The axis band height chartFrame sets.
const axisHeight = 22
const legendHeight = 18
const gap = 8

// The plot includes its marker space and baseline; every chart state also holds the axis band and legend under it.
export const timeSeriesLayout = {
  plotHeight,
  axisHeight,
  legendHeight,
  gap,
  chartHeight: plotHeight + gap + axisHeight + gap + legendHeight,
}
