import { useId } from 'react'
import { PasswordIcon } from '@/components/icons/password-icon'
import { Button } from '@/components/ui/button'
import { FieldDescription } from '@/components/ui/field-description'
import { Input } from '@/components/ui/input'
import { RouteInspectorField } from '@/modules/links/blocks/route-inspector-field'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'

export function LinkRoutePasswordField({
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
    <RouteInspectorSection title="Access">
      <RouteInspectorField
        label="Visitor password"
        icon={<PasswordIcon />}
        htmlFor={id}
        invalid={invalid}
        description={
          removePassword
            ? 'Password protection is removed when you save.'
            : passwordProtected
              ? 'A new password revokes access for visitors who entered the current one.'
              : 'Visitors enter this password before continuing. It is never shown after saving.'
        }
      >
        <Input
          id={id}
          name="password"
          type="password"
          minLength={8}
          maxLength={128}
          autoComplete="new-password"
          aria-invalid={invalid || undefined}
          placeholder={
            passwordProtected ? 'Leave blank to keep the current password' : 'At least 8 characters'
          }
          value={password}
          onValueChange={(next) =>
            onChange({ password: next, removePassword: next ? false : removePassword })
          }
        />
        {invalid && (
          <FieldDescription tone="error">Password must be between 8 and 128 characters.</FieldDescription>
        )}
        {passwordProtected && removePassword && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onChange({ password: '', removePassword: false })}
          >
            Keep password
          </Button>
        )}
      </RouteInspectorField>
    </RouteInspectorSection>
  )
}
