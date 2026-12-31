import * as stylex from '@stylexjs/stylex'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import type { ComponentProps } from 'react'
import { background, content, effect, radius, space, text } from '@/styles/tokens.stylex'

export function TooltipContent({
  side,
  align,
  xstyle,
  ...props
}: ComponentProps<typeof BaseTooltip.Popup> &
  Pick<ComponentProps<typeof BaseTooltip.Positioner>, 'side' | 'align'> & {
    xstyle?: stylex.StyleXStyles
  }) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} align={align} sideOffset={6} {...stylex.props(styles.positioner)}>
        <BaseTooltip.Popup {...props} {...stylex.props(styles.popup, xstyle)} />
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  )
}

const styles = stylex.create({
  positioner: { zIndex: 20 },
  popup: {
    paddingBlock: space.xs,
    paddingInline: space.sm,
    maxWidth: 'min(280px, calc(100vw - 24px))',
    boxSizing: 'border-box',
    borderRadius: radius.sm,
    backgroundColor: background.raised,
    color: content.primary,
    boxShadow: effect.floating,
    fontSize: text.sm,
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
  },
})
