import * as stylex from '@stylexjs/stylex'
import { useId, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { control, space, state, text } from '@/styles/tokens.stylex'
import { linkUtmPopover } from './link-utm-popover.stylex'

// The compact UTM fields of a list row's popover. The consumer supplies the template select and owns URL
// edits and saving.
export function LinkUtmPopoverForm({
  template,
  fields,
  disabled = false,
  pending = false,
  error,
  submitDisabled,
  onSubmit,
  onCancel,
  onReload,
}: {
  template?: ReactNode
  fields: readonly { name: string; label: string; value: string; onChange: (value: string) => void }[]
  disabled?: boolean
  pending?: boolean
  error?: string | null
  submitDisabled: boolean
  onSubmit: () => void
  onCancel: () => void
  // Offered after a version conflict: drops the unsaved values so the form shows the latest ones.
  onReload?: () => void
}) {
  const id = useId()
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!submitDisabled && !pending) onSubmit()
      }}
      {...stylex.props(compactControls, compactText, linkUtmPopover.body)}
    >
      {template && (
        <div {...stylex.props(linkUtmPopover.row, styles.row)}>
          <span {...stylex.props(linkUtmPopover.label)}>Template</span>
          {template}
        </div>
      )}
      {fields.map((field) => (
        <div key={field.name} {...stylex.props(linkUtmPopover.row, styles.row)}>
          <label htmlFor={`${id}-${field.name}`} {...stylex.props(linkUtmPopover.label)}>
            {field.label}
          </label>
          <Input
            id={`${id}-${field.name}`}
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
            disabled={disabled || pending}
          />
        </div>
      ))}
      {error && (
        <p role="alert" {...stylex.props(styles.error)}>
          {error}
        </p>
      )}
      <div {...stylex.props(styles.actions)}>
        {onReload && (
          <Button size="sm" disabled={pending} onClick={onReload}>
            Reload
          </Button>
        )}
        <Button size="sm" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          size="sm"
          variant="primary"
          type="submit"
          aria-busy={pending || undefined}
          disabled={submitDisabled || pending}
        >
          {pending && <Spinner />}
          {pending ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  )
}

// The inputs and the consumer's template select share compact metrics, larger on phones and touch screens
// where text under 16px zooms the page on focus.
const compactControls = stylex.createTheme(control, {
  height: { default: control.heightSm, [breakpoints.phone]: '36px', '@media (pointer: coarse)': '36px' },
  paddingInline: control.paddingInlineSm,
})

const compactText = stylex.createTheme(text, {
  md: { default: text.sm, [breakpoints.phone]: '16px', '@media (pointer: coarse)': '16px' },
})

const styles = stylex.create({
  row: { alignItems: 'center' },
  error: { margin: 0, fontSize: text.sm, lineHeight: 1.4, color: state.errorText, overflowWrap: 'anywhere' },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: space.sm,
    marginTop: space.xs,
  },
})
