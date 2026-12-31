import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'

// The failure's consequence in one line: what stopped and since when.
export function DomainFailureSummary(props: ComponentProps<'p'>) {
  return <p {...props} {...stylex.props(styles.summary)} />
}

const styles = stylex.create({
  summary: { margin: 0, fontWeight: 500, color: content.primary },
})
