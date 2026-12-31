import * as stylex from '@stylexjs/stylex'
import { Separator as BaseSeparator } from '@base-ui/react/separator'
import type { ComponentProps } from 'react'
import { border } from '@/styles/tokens.stylex'

const VERTICAL = ':is([aria-orientation="vertical"])'

// A hairline between groups; vertical ones take the height of the row they divide.
export function Separator({
  xstyle,
  ...props
}: ComponentProps<typeof BaseSeparator> & { xstyle?: stylex.StyleXStyles }) {
  return <BaseSeparator {...props} {...stylex.props(styles.separator, xstyle)} />
}

const styles = stylex.create({
  separator: {
    flexShrink: 0,
    width: { default: 'auto', [VERTICAL]: 1 },
    height: { default: 1, [VERTICAL]: 'auto' },
    alignSelf: { default: 'auto', [VERTICAL]: 'stretch' },
    backgroundColor: border.subtle,
  },
})
