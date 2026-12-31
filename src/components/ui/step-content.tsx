import { use } from 'react'
import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'
import { StepStatus } from './step-status'

// What to do for the step; it goes away once the step is done.
export function StepContent(props: ComponentProps<'div'>) {
  if (use(StepStatus) === 'done') return null
  return <div {...props} {...stylex.props(styles.content)} />
}

const styles = stylex.create({
  content: { marginTop: space.sm },
})
