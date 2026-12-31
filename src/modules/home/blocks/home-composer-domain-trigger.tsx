import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { content, control } from '@/styles/tokens.stylex'

// The domain select's trigger: a lead word such as "on", then the value (a SelectValue) in a slot as wide as
// the longest of labels, so the input beside it never jumps between choices.
export function HomeComposerDomainTrigger({
  lead,
  labels,
  children,
  ...props
}: Omit<ComponentProps<typeof SelectTrigger>, 'xstyle'> & { lead?: ReactNode; labels: string[] }) {
  return (
    <SelectTrigger {...props}>
      <span {...stylex.props(styles.label)}>
        {lead && (
          <span aria-hidden="true" {...stylex.props(styles.lead)}>
            {lead}
          </span>
        )}
        <span {...stylex.props(styles.value)}>
          {children}
          {labels.map((label) => (
            <span key={label} aria-hidden="true" {...stylex.props(styles.sizer)}>
              {label}
            </span>
          ))}
        </span>
      </span>
    </SelectTrigger>
  )
}

const styles = stylex.create({
  label: { display: 'flex', alignItems: 'center', gap: control.gap, minWidth: 0 },
  lead: { flexShrink: 0, color: content.secondary },
  // A column as wide as its widest label; the labels take no height, so only the value shows. Beside the
  // input a long domain is capped; once stacked, the trigger has its own row.
  value: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    maxWidth: { default: 180, [breakpoints.content]: 'none' },
  },
  sizer: { height: 0, overflow: 'hidden', visibility: 'hidden', whiteSpace: 'nowrap' },
})
