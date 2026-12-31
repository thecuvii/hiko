import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The record type on one side, its DomainRecordStatus on the other.
export function DomainRecordHeader(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.header)} />
}

const styles = stylex.create({
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.xs },
})
