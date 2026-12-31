import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, border, content, radius, space, text } from '@/styles/tokens.stylex'

// What a change to a domain would affect, before it happens: a DomainImpactTitle, then DomainImpactRows.
export function DomainImpact(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.impact)} />
}

const styles = stylex.create({
  impact: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    fontSize: text.md,
    lineHeight: 1.45,
    color: content.primary,
    backgroundColor: background.band,
    boxShadow: `inset 0 0 0 1px ${border.subtle}`,
  },
})
