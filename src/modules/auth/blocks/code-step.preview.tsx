import * as stylex from '@stylexjs/stylex'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Text } from '@/components/ui/text'
import { CodeStepAddress } from './code-step-address'
import { CodeStepFooter } from './code-step-footer'
import { CodeStepInput } from './code-step-input'
import { CodeStepResendError } from './code-step-resend-error'

const states = [
  { resend: 'Resend code in 42s', waiting: true, error: null },
  { resend: 'Resend code', waiting: false, error: 'Too many codes were sent. Try again later.' },
]

// The code step in the sign-in column under its instructions: while the resend cooldown runs, and after a
// failed resend.
export default function CodeStepPreview() {
  return (
    <div {...stylex.props(styles.column)}>
      {states.map((state) => (
        <form key={state.resend} onSubmit={(event) => event.preventDefault()}>
          <FieldGroup>
            <Text>
              Enter the 6-digit code sent to{' '}
              <CodeStepAddress>jordan.lee@example-company.com.</CodeStepAddress> It expires in 5 minutes.
            </Text>
            <Field>
              <FieldLabel>Verification code</FieldLabel>
              <CodeStepInput />
            </Field>
            <Button type="submit" variant="primary" disabled>
              Sign in
            </Button>
            <CodeStepFooter>
              <Button variant="ghost" size="sm">
                Use a different email
              </Button>
              <Button variant="ghost" size="sm" disabled={state.waiting}>
                {state.resend}
              </Button>
              {state.error && <CodeStepResendError>{state.error}</CodeStepResendError>}
            </CodeStepFooter>
          </FieldGroup>
        </form>
      ))}
    </div>
  )
}

const styles = stylex.create({
  // The signed-out column is 360px wide.
  column: { display: 'flex', flexDirection: 'column', gap: 48, width: 360, maxWidth: '100%' },
})
