import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ReactNode } from 'react'
import { EditedIcon } from '@/components/icons/edited-icon'
import { controlStyles } from '@/components/ui/control-styles'
import { focusRing } from '@/styles/focus-ring'
import { content, effect, primary, text } from '@/styles/tokens.stylex'
import { routeMetrics } from './route-metrics.stylex'

const OPEN = ':is([aria-expanded="true"])'

// A part of a link that opens in place when clicked: an optional icon, a label, then its value. Unsaved edits
// are marked with a word as well as an icon, so the mark never depends on color.
export function LinkNode({
  icon,
  label,
  edited = false,
  render,
  children,
  ...props
}: useRender.ComponentProps<'button'> & { icon?: ReactNode; label: ReactNode; edited?: boolean }) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>(
      {
        type: 'button',
        children: (
          <>
            {icon}
            <span {...stylex.props(styles.label)}>{label}</span>
            {children !== undefined && <span {...stylex.props(styles.value)}>{children}</span>}
            {edited && (
              <span {...stylex.props(styles.edited)}>
                <EditedIcon />
                edited
              </span>
            )}
          </>
        ),
        ...stylex.props(controlStyles.base, controlStyles.pressable, focusRing.outside, styles.node),
      },
      props,
    ),
  })
}

const styles = stylex.create({
  node: {
    width: 'fit-content',
    flexShrink: 0,
    height: routeMetrics.node,
    paddingInline: 10,
    boxShadow: { default: effect.control, [OPEN]: effect.controlFocus },
  },
  label: { color: content.secondary, whiteSpace: 'nowrap' },
  value: {
    maxWidth: 280,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: content.primary,
  },
  edited: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    fontSize: text.sm,
    color: primary.text,
  },
})
