import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { content, radius } from '@/styles/tokens.stylex'

// A destination the last check opened. Most rows are healthy, so a quiet dot stands for it and the rows that
// need attention stand out; the label names it on hover and for assistive technology.
export function LinkDestinationHealthy({
  label,
  ...props
}: Omit<ComponentProps<'span'>, 'children' | 'title'> & { label: string }) {
  return (
    <span {...props} title={label} {...stylex.props(styles.healthy)}>
      <span aria-hidden="true" {...stylex.props(styles.dot)} />
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  )
}

const styles = stylex.create({
  healthy: { display: 'inline-flex', alignItems: 'center', height: '1lh', verticalAlign: 'top' },
  dot: { width: 6, height: 6, borderRadius: radius.full, backgroundColor: content.tertiary },
})
