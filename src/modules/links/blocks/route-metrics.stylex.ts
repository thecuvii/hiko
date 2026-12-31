import * as stylex from '@stylexjs/stylex'

// Route parts line up on the middle of their node row, so connectors are drawn from these.
export const routeMetrics = stylex.defineConsts({
  node: '32px',
  middle: '16px',
  connector: '20px',
  line: '1.5px',
})
