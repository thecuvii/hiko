import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { ResendCodeButton } from './resend-code-button'
import { session } from './session'
import { FieldGroup } from '@/components/ui/field-group'
import { CodeStepFooter } from '@/modules/auth/blocks/code-step-footer'
import { CodeStepInput } from '@/modules/auth/blocks/code-step-input'
import { AuthSubmitButton } from '@/modules/auth/blocks/auth-submit-button'

// The emailed code; a full code signs in on its own.
export function CodeStep({
  email,
  sentAt,
  redirectTo,
  onResent,
  onBack,
}: {
  email: string
  sentAt: number
  redirectTo: string
  onResent: (at: number) => void
  onBack: () => void
}) {
  const signIn = session.useSignIn()
  const [code, setCode] = useState('')
  const submit = (value: string) => signIn.mutate({ email, code: value, redirectTo })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit(code)
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel>Verification code</FieldLabel>
          <CodeStepInput
            name="code"
            value={code}
            onValueChange={setCode}
            onValueComplete={submit}
            disabled={signIn.isPending}
          />
        </Field>
        {signIn.error && (
          <Alert>
            <AlertDescription>{errorMessage(signIn.error)}</AlertDescription>
          </Alert>
        )}
        <AuthSubmitButton
          type="submit"
          variant="primary"
          disabled={signIn.isPending || code.length < 6}
          pending={signIn.isPending}
          label="Sign in"
          pendingLabel="Signing in…"
        />
        <CodeStepFooter>
          <Button variant="ghost" size="sm" onClick={onBack}>
            Use a different email
          </Button>
          <ResendCodeButton
            email={email}
            sentAt={sentAt}
            onSent={(at) => {
              setCode('')
              signIn.reset()
              onResent(at)
            }}
          />
        </CodeStepFooter>
      </FieldGroup>
    </form>
  )
}
