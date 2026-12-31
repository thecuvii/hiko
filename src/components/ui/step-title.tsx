import { use } from 'react'
import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { visuallyHidden } from '@/styles/visually-hidden'
import { content } from '@/styles/tokens.stylex'
import { StepStatus } from './step-status'

// Steps still ahead read quieter; finished ones say so to assistive tech.
export function StepTitle({ children, ...props }: ComponentProps<'p'>) {
  const status = use(StepStatus)
  return (
    <p {...props} {...stylex.props(styles.title, tones[status])}>
      {children}
      {status === 'done' && <span {...stylex.props(visuallyHidden.root)}> (done)</span>}
    </p>
  )
}

const styles = stylex.create({
  title: { margin: 0, fontWeight: 500 },
})

const tones = stylex.create({
  done: { color: content.primary },
  current: { color: content.primary },
  pending: { color: content.secondary },
})
