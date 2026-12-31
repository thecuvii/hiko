import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// A number at the end of a DomainImpactRow, such as clicks per day.
export function DomainImpactFigure(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.figure)} />
}

const styles = stylex.create({
  figure: { fontSize: text.sm, fontVariantNumeric: 'tabular-nums', color: content.secondary },
})
