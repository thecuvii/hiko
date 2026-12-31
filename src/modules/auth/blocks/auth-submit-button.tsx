import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'

// Both labels size the same button, so a delayed sign-in request does not move adjacent controls.
export function AuthSubmitButton({
  pending,
  label,
  pendingLabel,
  ...props
}: Omit<ComponentProps<typeof Button>, 'children'> & {
  pending: boolean
  label: string
  pendingLabel: string
}) {
  return (
    <Button {...props} aria-busy={pending || undefined}>
      <span {...stylex.props(styles.labels)}>
        <span aria-hidden={pending} {...stylex.props(styles.label, pending && styles.hidden)}>
          {label}
        </span>
        <span aria-hidden={!pending} {...stylex.props(styles.label, !pending && styles.hidden)}>
          {pendingLabel}
        </span>
      </span>
    </Button>
  )
}

const styles = stylex.create({
  labels: { display: 'grid' },
  label: { gridArea: '1 / 1', textAlign: 'center' },
  hidden: { visibility: 'hidden' },
})
