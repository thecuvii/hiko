import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// What can be added under a route, such as the Add rule menu and a note, in one wrapping row.
export function LinkRouteAdd(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.add)} />
}

const styles = stylex.create({
  add: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space.sm, minHeight: 32 },
})
