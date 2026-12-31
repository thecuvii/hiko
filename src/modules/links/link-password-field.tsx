import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'

// Sets a visitor password, or removes the one the link has; stored passwords are never shown.
export function LinkPasswordField({
  passwordProtected,
  password,
  removePassword,
  onChange,
}: {
  passwordProtected: boolean
  password: string
  removePassword: boolean
  onChange: (value: { password: string; removePassword: boolean }) => void
}) {
  const id = useId()
  const invalid = Boolean(password) && (password.length < 8 || password.length > 128)
  return (
    <Field invalid={invalid}>
      <FieldLabel htmlFor={id}>Visitor password</FieldLabel>
      <Input
        id={id}
        name="password"
        type="password"
        aria-invalid={invalid || undefined}
        minLength={8}
        maxLength={128}
        autoComplete="new-password"
        placeholder={passwordProtected ? 'Leave blank to keep the current password' : 'At least 8 characters'}
        value={password}
        onValueChange={(next) => onChange({ password: next, removePassword: next ? false : removePassword })}
      />
      <FieldDescription>
        {removePassword
          ? 'Password protection is removed when you save'
          : passwordProtected
            ? 'A new password revokes access for visitors who entered the current one'
            : 'Visitors enter it before they are redirected. It is never shown after saving'}
      </FieldDescription>
      {invalid && (
        <FieldDescription tone="error">Password must be between 8 and 128 characters</FieldDescription>
      )}
      {passwordProtected && (
        <Button
          size="sm"
          variant={removePassword ? 'secondary' : 'danger'}
          onClick={() => onChange({ password: '', removePassword: !removePassword })}
        >
          {removePassword ? 'Keep password' : 'Remove password'}
        </Button>
      )}
    </Field>
  )
}
