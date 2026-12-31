import * as stylex from '@stylexjs/stylex'

// Country rules stack once their panel no longer fits a country and a destination side by side.
export const linkCountryRuleBreakpoints = stylex.defineConsts({
  narrow: '@media (max-width: 600px)',
})
