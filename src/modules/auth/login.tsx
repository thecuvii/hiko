import { useState } from 'react'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { CodeStepAddress } from './blocks/code-step-address'
import { CodeStep } from './code-step'
import { EmailStep } from './email-step'

// Email first, then the emailed code; new addresses get an account on the way.
export function Login({ redirectTo = '/' }: { redirectTo?: string }) {
  const [sent, setSent] = useState<{ email: string; at: number } | null>(null)
  return (
    <>
      <Heading level={1}>{sent ? 'Check your email' : 'Sign in to Hiko'}</Heading>
      <Text>
        {sent ? (
          <>
            Enter the 6-digit code sent to <CodeStepAddress>{sent.email}.</CodeStepAddress> It expires in 5
            minutes.
          </>
        ) : (
          'Enter your email and we will send you a sign-in code. No password needed.'
        )}
      </Text>
      {sent ? (
        <CodeStep
          email={sent.email}
          sentAt={sent.at}
          redirectTo={redirectTo}
          onResent={(at) => setSent({ ...sent, at })}
          onBack={() => setSent(null)}
        />
      ) : (
        <EmailStep onSent={(email, at) => setSent({ email, at })} />
      )}
    </>
  )
}
