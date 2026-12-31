import * as stylex from '@stylexjs/stylex'
import { border, space } from '@/styles/tokens.stylex'
import { domainListWidth } from './domain-list-width.stylex'

// The columns a hostname's header and its path rows share, so their columns and trailing edges line up: the
// hostname icon over the tree line, the hostname or path, links, traffic, badges and a chevron.
export const domainGrid = stylex.create({
  columns: {
    display: 'grid',
    gridTemplateColumns: {
      default: '18px minmax(0, 1fr) 72px 160px 148px 18px',
      [domainListWidth.compact]: '18px minmax(0, 1fr) 64px 96px 18px',
    },
    gridTemplateAreas: {
      default: '"lead main links traffic badges chevron"',
      [domainListWidth.compact]: '"lead main links traffic chevron" "lead badges badges badges chevron"',
    },
    alignItems: 'center',
    alignContent: 'center',
    columnGap: space.md,
    paddingInline: space.sm,
  },
  // One of several paths on a hostname: a hairline down the lead column, under the hostname icon.
  branch: {
    backgroundImage: `linear-gradient(${border.default}, ${border.default})`,
    backgroundPosition: '16px 0',
    backgroundSize: '1px 100%',
    backgroundRepeat: 'no-repeat',
  },
})
