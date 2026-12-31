import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { content, text } from '@/styles/tokens.stylex'

// A cell after the title, aligned to the end: quiet text such as a time, or a number set on its digits. It
// moves with its column when a tier change adds or drops one before it.
export function HomeLinkListValue({
  variant = 'muted',
  children,
}: {
  variant?: 'muted' | 'number'
  children?: ReactNode
}) {
  return <DashboardShift xstyle={[styles.value, variants[variant]]}>{children}</DashboardShift>
}

const styles = stylex.create({
  value: { display: 'flex', justifyContent: 'flex-end', whiteSpace: 'nowrap' },
})

const variants = stylex.create({
  muted: { fontSize: text.sm, color: content.secondary },
  number: { fontVariantNumeric: 'tabular-nums', color: content.primary },
})
