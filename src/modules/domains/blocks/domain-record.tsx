import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, border, radius, space } from '@/styles/tokens.stylex'

// One DNS record to create: a DomainRecordHeader, then a DomainRecordField per field.
export function DomainRecord(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.record)} />
}

const styles = stylex.create({
  record: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xs,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: background.band,
    boxShadow: `inset 0 0 0 1px ${border.subtle}`,
  },
})
