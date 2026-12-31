import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// Stacks the Fields of a form, with its alerts and footer.
export function FieldGroup(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.group)} />
}

const styles = stylex.create({
  group: { display: 'flex', flexDirection: 'column', gap: space.lg, minWidth: 0 },
})
