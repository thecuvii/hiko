import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import { Field } from './field'
import { FieldDescription } from './field-description'
import { FieldLabel } from './field-label'
import { InputOTP } from './input-otp'
import { InputOTPGroup } from './input-otp-group'
import { InputOTPSeparator } from './input-otp-separator'
import { InputOTPSlot } from './input-otp-slot'

// Six digits in two groups of three, as the sign-in code uses it: empty, completed and disabled.
function Code({ defaultValue, disabled }: { defaultValue?: string; disabled?: boolean }) {
  const [completed, setCompleted] = useState<string | null>(null)
  return (
    <Field>
      <FieldLabel>Verification code</FieldLabel>
      <InputOTP length={6} defaultValue={defaultValue} disabled={disabled} onValueComplete={setCompleted}>
        <InputOTPGroup>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot />
          <InputOTPSlot />
          <InputOTPSlot />
        </InputOTPGroup>
      </InputOTP>
      <FieldDescription>
        {completed ? `Completed with ${completed}` : 'Type or paste six digits'}
      </FieldDescription>
    </Field>
  )
}

export default function InputOTPPreview() {
  return (
    <div {...stylex.props(styles.column)}>
      <Code />
      <Code defaultValue="074919" />
      <Code defaultValue="074" disabled />
    </div>
  )
}

const styles = stylex.create({
  column: { display: 'flex', flexDirection: 'column', gap: 32 },
})
