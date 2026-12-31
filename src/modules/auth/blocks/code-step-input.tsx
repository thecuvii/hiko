import type { ComponentProps } from 'react'
import { InputOTP } from '@/components/ui/input-otp'
import { InputOTPGroup } from '@/components/ui/input-otp-group'
import { InputOTPSeparator } from '@/components/ui/input-otp-separator'
import { InputOTPSlot } from '@/components/ui/input-otp-slot'

// The emailed six-digit code in two groups of three, focused when the step opens.
export function CodeStepInput(props: Omit<ComponentProps<typeof InputOTP>, 'length' | 'children'>) {
  return (
    <InputOTP {...props} length={6}>
      <InputOTPGroup>
        <InputOTPSlot autoFocus />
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
  )
}
