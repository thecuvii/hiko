import * as stylex from '@stylexjs/stylex'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { border, space } from '@/styles/tokens.stylex'

// One shape for loaded observations and their placeholders, as Recent links lays a link out: the site icon
// beside the short link, then how long ago at the end of the row. Narrow, the source and its marks sit under
// the link; wide, they move up into a column of their own, so each visit takes one line.
export const homeRecentClickLayout = stylex.create({
  // The list owns the columns, so every row's source and time line up whatever each time's width.
  list: {
    display: 'grid',
    gridTemplateColumns: {
      default: '32px minmax(0, 1fr) auto',
      [dashboardTiers.wide]: '32px minmax(0, 1fr) minmax(0, 40%) auto',
    },
    minWidth: 0,
  },
  row: {
    gridColumn: '1 / -1',
    display: 'grid',
    gridTemplateColumns: 'subgrid',
    gridTemplateAreas: {
      default: '"icon title time" "icon meta time"',
      [dashboardTiers.wide]: '"icon title meta time"',
    },
    alignItems: 'center',
    columnGap: space.md,
    rowGap: 1,
    minHeight: 36,
    paddingBlock: 6,
    boxSizing: 'border-box',
    borderTopWidth: { default: 1, ':first-child': 0 },
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
  },
  icon: { gridArea: 'icon', display: 'flex' },
  title: { gridArea: 'title', minWidth: 0 },
  meta: { gridArea: 'meta', minWidth: 0 },
  time: { gridArea: 'time', justifySelf: 'end' },
})
