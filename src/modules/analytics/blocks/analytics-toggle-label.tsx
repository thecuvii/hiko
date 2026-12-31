import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Label } from '@/components/ui/label'
import { content, space, text } from '@/styles/tokens.stylex'

// A quiet checkbox label for report options, sized to sit in a section header.
export function AnalyticsToggleLabel(props: Omit<ComponentProps<typeof Label>, 'xstyle'>) {
  return <Label {...props} xstyle={styles.label} />
}

const styles = stylex.create({
  label: { display: 'inline-flex', gap: space.sm, fontSize: text.sm, color: content.secondary },
})
