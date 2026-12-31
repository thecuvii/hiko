import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, primary, space, text } from '@/styles/tokens.stylex'

// Whether the live check found the record; compose an icon and its text inside.
export function DomainRecordStatus({
  variant,
  ...props
}: ComponentProps<'span'> & { variant: 'waiting' | 'found' }) {
  return <span {...props} {...stylex.props(styles.status, variants[variant])} />
}

const styles = stylex.create({
  status: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xs,
    fontSize: text.sm,
  },
})

const variants = stylex.create({
  waiting: { color: content.secondary },
  found: { color: primary.text },
})
