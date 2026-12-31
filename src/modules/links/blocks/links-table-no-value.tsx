import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { content } from '@/styles/tokens.stylex'

// Stands in for a value a cell cannot show, such as clicks while analytics are not available, a destination
// that has not been checked or a link without tags. The cell shows a dash; the label says why, on hover and
// for assistive technology.
export function LinksTableNoValue({
  label,
  ...props
}: Omit<ComponentProps<'span'>, 'children' | 'title'> & { label: string }) {
  return (
    <span {...props} title={label} {...stylex.props(styles.none)}>
      <span aria-hidden="true">—</span>
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  )
}

const styles = stylex.create({
  none: { color: content.tertiary },
})
