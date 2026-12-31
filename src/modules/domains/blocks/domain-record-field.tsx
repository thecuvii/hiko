import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A DomainRecordLabel, the value, then room for a copy button.
export function DomainRecordField(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.field)} />
}

const styles = stylex.create({
  field: {
    display: 'grid',
    gridTemplateColumns: '48px minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: space.sm,
  },
})
