import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { visuallyHidden } from '@/styles/visually-hidden'

// Text for assistive technology only, such as the name of an icon-only column.
export function VisuallyHidden(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(visuallyHidden.root)} />
}
