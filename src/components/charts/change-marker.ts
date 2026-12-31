import * as stylex from '@stylexjs/stylex'
import { background, border, content, radius, text } from '@/styles/tokens.stylex'

// The pill that names a change on a chart and in its ChangeList.
export const changeMarker = stylex.create({
  root: {
    display: 'grid',
    placeItems: 'center',
    minWidth: 16,
    height: 16,
    paddingInline: 3,
    boxSizing: 'border-box',
    borderRadius: radius.full,
    fontSize: text.xs,
    fontWeight: 600,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    color: content.primary,
    backgroundColor: background.raised,
    boxShadow: `inset 0 0 0 1px ${border.default}`,
  },
})
