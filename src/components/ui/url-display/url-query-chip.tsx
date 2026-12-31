import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { content, effect, menu, radius, text } from '@/styles/tokens.stylex'

const DISABLED = ':is(:disabled, [data-disabled])'
const OPEN = ':is([data-popup-open], [aria-expanded="true"])'
const surface = `linear-gradient(in oklch, ${menu.top}, ${menu.bottom})`
const highlighted = `linear-gradient(${menu.highlight}, ${menu.highlight}), ${surface}`

// The button a folded query group shows after the address: an optional leading icon and a label that is
// cut first when the line runs out of room. Render it as a popover trigger or a panel toggle.
export function UrlQueryChip({ icon, children, ...props }: ComponentProps<'button'> & { icon?: ReactNode }) {
  return (
    <button
      type="button"
      {...props}
      {...stylex.props(styles.chip, icon != null && styles.withIcon, focusRing.outside)}
    >
      {icon}
      <span {...stylex.props(styles.label)}>{children}</span>
    </button>
  )
}

const styles = stylex.create({
  // The chip never clips itself: the label cuts its own text, so the coarse-pointer hit area can overhang.
  chip: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 3,
    height: 18,
    minWidth: 0,
    maxWidth: '100%',
    paddingBlock: 0,
    paddingInlineStart: 4,
    paddingInlineEnd: 6,
    boxSizing: 'border-box',
    borderWidth: 0,
    borderRadius: radius.xs,
    fontFamily: 'inherit',
    fontSize: text.sm,
    fontWeight: 450,
    lineHeight: '16px',
    whiteSpace: 'nowrap',
    verticalAlign: 'middle',
    touchAction: 'manipulation',
    cursor: { default: 'pointer', [DISABLED]: 'not-allowed' },
    opacity: { default: 1, [DISABLED]: 0.4 },
    color: {
      default: content.secondary,
      [OPEN]: content.primary,
      '@media (hover: hover)': { ':hover:not(:disabled)': content.primary },
    },
    // The popover's own surface at chip scale, so a chip and the layer it opens read as one material; hover
    // and being open lay the menu's highlight over it, and a press settles its lift.
    backgroundColor: menu.bottom,
    backgroundImage: {
      default: surface,
      [OPEN]: highlighted,
      '@media (hover: hover)': { ':hover:not(:disabled)': highlighted },
      ':active:not(:disabled)': highlighted,
    },
    boxShadow: { default: effect.chip, ':active:not(:disabled)': effect.chipPressed },
    transitionProperty: 'box-shadow, color',
    transitionDuration: '120ms',
    transitionTimingFunction: 'ease-out',
    '::before': {
      content: { default: null, '@media (pointer: coarse)': '""' },
      position: 'absolute',
      top: '50%',
      insetInline: 0,
      height: 40,
      transform: 'translateY(-50%)',
    },
  },
  withIcon: { paddingInlineStart: 3 },
  label: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
