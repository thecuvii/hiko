import * as stylex from '@stylexjs/stylex'

// The size tiers dashboard widgets branch on, as container queries on a card's body. Width is compact below
// 360px and wide from 560px; height is short below 260px and tall from 520px; between them is regular.
export const dashboardTiers = stylex.defineConsts({
  compact: '@container dashboard-body (width < 360px)',
  wide: '@container dashboard-body (width >= 560px)',
  short: '@container dashboard-body (height < 260px)',
  tall: '@container dashboard-body (height >= 520px)',
})
