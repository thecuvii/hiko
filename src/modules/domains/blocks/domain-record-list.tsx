import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The DNS records a setup step asks for, one DomainRecord after another.
export function DomainRecordList(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.list)} />
}

const styles = stylex.create({
  list: { display: 'flex', flexDirection: 'column', gap: space.sm },
})
