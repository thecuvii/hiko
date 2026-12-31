import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// The hostname heading a DomainGroup.
export function DomainGroupName(props: ComponentProps<'h2'>) {
  return <h2 {...props} {...stylex.props(styles.name)} />
}

const styles = stylex.create({
  name: {
    margin: 0,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: text.md,
    fontWeight: 600,
    color: content.primary,
  },
})
