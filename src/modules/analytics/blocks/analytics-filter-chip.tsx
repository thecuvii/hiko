import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CloseIcon } from '@/components/icons/close-icon'

// Recorded query values can be long and unbroken. Keep removal visible at every viewport width.
export function AnalyticsFilterChip({
  icon,
  children,
  ...props
}: ComponentProps<typeof Button> & { icon?: ReactNode }) {
  return (
    <Button {...props} size="sm" xstyle={styles.chip}>
      {icon}
      <span {...stylex.props(styles.label)}>{children}</span>
      <CloseIcon />
    </Button>
  )
}

const styles = stylex.create({
  chip: {
    maxWidth: '100%',
    minWidth: 0,
    minHeight: 28,
    height: 'auto',
    whiteSpace: 'normal',
    paddingBlock: 6,
  },
  label: { minWidth: 0, overflowWrap: 'anywhere', textAlign: 'start' },
})
