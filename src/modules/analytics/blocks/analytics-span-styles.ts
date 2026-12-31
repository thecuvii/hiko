import * as stylex from '@stylexjs/stylex'
import { background, content, radius, text } from '@/styles/tokens.stylex'

// The span a card's numbers cover, as a badge on its title line, shared by AnalyticsSpanBadge and the trigger
// of AnalyticsSpanSelect, which keeps the shape with its chevron and tints a step deeper while hovered or open.
export const analyticsSpanStyles = stylex.create({
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    height: 24,
    paddingInline: 8,
    boxSizing: 'border-box',
    borderRadius: radius.xs,
    fontSize: text.sm,
    fontWeight: 500,
    color: content.primary,
    whiteSpace: 'nowrap',
    backgroundColor: background.subtle,
  },
  trigger: {
    width: 'auto',
    gap: 2,
    paddingInlineEnd: 4,
    boxShadow: 'none',
    backgroundColor: {
      default: background.subtle,
      ':hover': background.fill,
      ':is([data-popup-open])': background.fill,
    },
  },
})
