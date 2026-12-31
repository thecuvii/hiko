import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { background, content, primary, radius, space, text } from '@/styles/tokens.stylex'

const ACTIVE = ':is([aria-pressed="true"])'

// A row with a bar behind it sized by share (0 to 1). With onClick it is pressable and an active row takes the
// brand tint; without, it only reads. A muted row fades back while another row has the reader's attention.
// Other props, such as pointer handlers, go to the list item, which keeps its own styling. Compose
// AnalyticsBreakdownLabel and AnalyticsBreakdownValue inside.
export function AnalyticsBreakdownItem({
  active = false,
  muted = false,
  share,
  onClick,
  children,
  ...props
}: Omit<ComponentProps<'li'>, 'onClick'> & {
  active?: boolean
  muted?: boolean
  share: number
  onClick?: () => void
  children: ReactNode
}) {
  const row = (
    <>
      <span aria-hidden="true" {...stylex.props(styles.fill, styles.width(`${share * 100}%`))} />
      {children}
    </>
  )
  return (
    <li {...props} {...stylex.props(styles.item, muted && styles.muted)}>
      {onClick ? (
        <button
          type="button"
          aria-pressed={active}
          onClick={onClick}
          {...stylex.props(stylex.defaultMarker(), styles.row, styles.pressable, focusRing.inside)}
        >
          {row}
        </button>
      ) : (
        <div {...stylex.props(stylex.defaultMarker(), styles.row)}>{row}</div>
      )}
    </li>
  )
}

const styles = stylex.create({
  item: {
    transitionProperty: 'opacity',
    transitionDuration: { default: '120ms', '@media (prefers-reduced-motion: reduce)': '0s' },
  },
  muted: { opacity: 0.4 },
  row: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    width: '100%',
    height: 30,
    paddingInline: space.sm,
    boxSizing: 'border-box',
    borderWidth: 0,
    borderRadius: radius.xs,
    overflow: 'hidden',
    font: 'inherit',
    fontSize: text.md,
    textAlign: 'start',
    color: { default: content.primary, [ACTIVE]: primary.text },
    backgroundColor: 'transparent',
  },
  pressable: {
    cursor: 'pointer',
    backgroundColor: { default: 'transparent', ':hover': background.subtle },
  },
  fill: {
    position: 'absolute',
    insetBlock: 0,
    insetInlineStart: 0,
    backgroundColor: {
      default: background.fill,
      [stylex.when.ancestor(':is([aria-pressed="true"])')]: primary.subtle,
    },
  },
  width: (width: string) => ({ width }),
})
