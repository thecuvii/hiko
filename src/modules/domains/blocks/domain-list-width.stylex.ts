import * as stylex from '@stylexjs/stylex'

// The domain list lays out by its own width, since the sidebar takes a varying share of the viewport. Below
// this, a hostname's grid drops the traffic bar and moves badges, meta and checks onto lines of their own.
export const domainListWidth = stylex.defineConsts({
  compact: '@container (max-width: 599px)',
})
