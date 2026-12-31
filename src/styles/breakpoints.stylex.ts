import * as stylex from '@stylexjs/stylex'

// Phones get larger inputs and tighter padding; below tablet the sidebar folds above the page;
// below content, multi-column page content stacks.
export const breakpoints = stylex.defineConsts({
  phone: '@media (max-width: 640px)',
  tablet: '@media (max-width: 768px)',
  content: '@media (max-width: 860px)',
})
