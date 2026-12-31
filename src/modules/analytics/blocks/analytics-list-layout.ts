const visibleRows = 5
const breakdownRowHeight = 30
const breakdownGap = 2
const utmRowHeight = 44
const utmGap = 4

// A compact top-five viewport preserves sparse and empty states; further recorded values remain scrollable.
export const analyticsListLayout = {
  visibleRows,
  breakdownRowHeight,
  breakdownHeight: visibleRows * breakdownRowHeight + (visibleRows - 1) * breakdownGap,
  utmRowHeight,
  utmHeight: visibleRows * utmRowHeight + (visibleRows - 1) * utmGap,
  compareHeight: (visibleRows + 1) * 41,
  compareSummaryHeight: 4 * 24,
}
