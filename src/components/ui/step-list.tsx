import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// An ordered checklist of Steps; name it with aria-label.
export function StepList(props: ComponentProps<'ol'>) {
  return <ol {...props} {...stylex.props(styles.list)} />
}

const styles = stylex.create({
  list: { display: 'flex', flexDirection: 'column', margin: 0, padding: 0, listStyle: 'none' },
})
