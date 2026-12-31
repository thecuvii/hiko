import * as stylex from '@stylexjs/stylex'
import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ComponentProps } from 'react'

// The scrolling list under the CommandHeader; renders each group or item through its child function.
export function CommandList(props: ComponentProps<typeof Autocomplete.List>) {
  return (
    // Keyboard focus stays in the input; the area only scrolls.
    <div tabIndex={-1} {...stylex.props(styles.area)}>
      <Autocomplete.List {...props} {...stylex.props(styles.list)} />
    </div>
  )
}

const styles = stylex.create({
  area: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    scrollPaddingBlock: 6,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    outline: 'none',
    padding: { default: 6, ':empty': 0 },
  },
})
