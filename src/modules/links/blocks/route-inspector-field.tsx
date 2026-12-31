import type { ReactNode } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { background, content, effect, primary, radius, text } from '@/styles/tokens.stylex'

export function RouteInspectorField({
  label,
  icon,
  htmlFor,
  labelId,
  nativeLabel = true,
  invalid,
  description,
  children,
}: {
  label: string
  icon: ReactNode
  htmlFor?: string
  labelId?: string
  nativeLabel?: boolean
  invalid?: boolean
  description?: ReactNode
  children: ReactNode
}) {
  return (
    <Field invalid={invalid} render={<div {...stylex.props(focusTheme)} />}>
      <FieldLabel id={labelId} htmlFor={htmlFor} nativeLabel={nativeLabel}>
        <span {...stylex.props(styles.label)}>
          <span aria-hidden="true" {...stylex.props(styles.icon)}>
            {icon}
          </span>
          {label}
        </span>
      </FieldLabel>
      {children}
      {description && <FieldDescription>{description}</FieldDescription>}
    </Field>
  )
}

// Reuse the control's focus behavior with the canvas focus ink, keeping validation styles intact.
const focusTheme = stylex.createTheme(effect, {
  controlFocus: `inset 0 0 0 2px ${primary.focus}`,
})

const styles = stylex.create({
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
    fontSize: text.sm,
    fontWeight: 500,
    lineHeight: 1.5,
    color: content.primary,
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    flexShrink: 0,
    borderRadius: radius.sm,
    backgroundColor: background.subtle,
    color: content.secondary,
  },
})
