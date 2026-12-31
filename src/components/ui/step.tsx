import * as stylex from '@stylexjs/stylex'
import { CheckIcon } from '@/components/icons/check-icon'
import type { ComponentProps } from 'react'
import { background, border, content, primary, radius, space, text } from '@/styles/tokens.stylex'
import { StepStatus } from './step-status'

// A numbered marker with a connector down to the next Step; compose StepTitle, StepDescription and StepContent.
export function Step({
  index,
  status,
  children,
  ...props
}: ComponentProps<'li'> & { index: number; status: 'done' | 'current' | 'pending' }) {
  return (
    <li
      aria-current={status === 'current' ? 'step' : undefined}
      {...props}
      {...stylex.props(stylex.defaultMarker(), styles.step)}
    >
      <span aria-hidden="true" {...stylex.props(styles.connector)} />
      <span aria-hidden="true" {...stylex.props(styles.marker, markers[status])}>
        {status === 'done' ? <CheckIcon xstyle={styles.check} /> : index}
      </span>
      <div {...stylex.props(styles.body)}>
        <StepStatus value={status}>{children}</StepStatus>
      </div>
    </li>
  )
}

const styles = stylex.create({
  step: {
    position: 'relative',
    display: 'flex',
    gap: space.md,
    paddingBottom: { default: space.xl, ':last-child': 0 },
  },
  // Runs from this marker down to the next one.
  connector: {
    display: { default: 'block', [stylex.when.ancestor(':last-child')]: 'none' },
    position: 'absolute',
    top: 26,
    bottom: 4,
    insetInlineStart: 11,
    width: 1,
    backgroundColor: border.default,
  },
  marker: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    width: 22,
    height: 22,
    borderRadius: radius.full,
    fontSize: text.xs,
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
  },
  // Sized to the 22px marker rather than the 18px control icon.
  check: { width: 14, height: 14 },
  body: { display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1, minWidth: 0, paddingTop: 2 },
})

const markers = stylex.create({
  done: { color: primary.onAction, backgroundColor: primary.action },
  current: {
    color: content.primary,
    backgroundColor: background.raised,
    boxShadow: `0 0 0 1px ${primary.border}`,
  },
  pending: { color: content.tertiary, backgroundColor: background.raised },
})
