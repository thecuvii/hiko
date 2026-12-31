import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Positions addons over an Input; the Input makes room for them.
export function InputGroup(props: ComponentProps<'div'>) {
  return <div data-slot="input-group" {...props} {...stylex.props(stylex.defaultMarker(), styles.group)} />
}

const styles = stylex.create({
  group: { position: 'relative', display: 'flex', minWidth: 0 },
})
