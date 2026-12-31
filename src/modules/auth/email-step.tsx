import { useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { session } from './session'
import { AuthSubmitButton } from '@/modules/auth/blocks/auth-submit-button'

// Asks for the address a sign-in code is sent to; submitting waits for hydration.
export function EmailStep({ onSent }: { onSent: (email: string, at: number) => void }) {
  const hydrated = useHydrated()
  const send = session.useSendCode()
  const [email, setEmail] = useState('')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send.mutate(email, { onSuccess: (at) => onSent(email.trim(), at) })
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input
            name="email"
            type="email"
            spellCheck={false}
            autoComplete="email"
            autoFocus
            required
            value={email}
            onValueChange={setEmail}
          />
        </Field>
        {send.error && (
          <Alert>
            <AlertDescription>{errorMessage(send.error)}</AlertDescription>
          </Alert>
        )}
        <AuthSubmitButton
          type="submit"
          variant="primary"
          disabled={!hydrated || send.isPending}
          pending={send.isPending}
          label="Continue"
          pendingLabel="Sending…"
        />
      </FieldGroup>
    </form>
  )
}
