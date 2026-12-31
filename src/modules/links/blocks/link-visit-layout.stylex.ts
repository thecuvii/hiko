import * as stylex from '@stylexjs/stylex'
import { border } from '@/styles/tokens.stylex'

const narrow = '@container link-events (max-width: 719px)'

// Loaded visits and their placeholders share a breakpoint, row boxes and supporting metadata columns.
export const linkVisitLayout = stylex.create({
  desktop: { display: { default: 'block', [narrow]: 'none' } },
  compact: { display: { default: 'none', [narrow]: 'block' } },
  row: {
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
    minWidth: 0,
    minHeight: 64,
    boxSizing: 'border-box',
    paddingBlock: 10,
    paddingInline: 12,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.subtle,
  },
  primary: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
    height: 20,
  },
  context: {
    display: 'grid',
    gridTemplateColumns: '20px minmax(0, 1fr) minmax(0, 1fr)',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
    height: 20,
    paddingInlineStart: 20,
  },
})
