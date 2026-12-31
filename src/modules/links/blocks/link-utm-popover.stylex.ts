import * as stylex from '@stylexjs/stylex'
import { content, space, text } from '@/styles/tokens.stylex'

// The popover's UTM rows, editable or read-only, share one width and one label column.
export const linkUtmPopover = stylex.create({
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    width: 'min(300px, calc(100vw - 48px))',
    maxWidth: '100%',
    minWidth: 0,
    margin: 0,
  },
  row: { display: 'grid', gridTemplateColumns: '64px minmax(0, 1fr)', columnGap: space.sm, minWidth: 0 },
  label: { fontSize: text.sm, color: content.secondary, overflowWrap: 'anywhere' },
})
