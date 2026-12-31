import { Context, Effect, Layer } from 'effect'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import type { Database } from '@/server/db.server'
import type { AppError } from '@/server/app-error'
import { localMail } from './mail.table'
import { keepsMailLocal } from './keeps-mail-local'

export type Mail = { to: string; subject: string; text: string }
export class Mailer extends Context.Service<
  Mailer,
  {
    send: (mail: Mail) => Effect.Effect<void, AppError>
  }
>()('hiko/Mailer') {}

export const mailerLayer = (env: Cloudflare.Env, db: Database) =>
  Layer.succeed(Mailer, {
    send: (mail) =>
      Effect.gen(function* () {
        if (keepsMailLocal(env)) {
          yield* attempt(async () => {
            await db.insert(localMail).values({
              id: crypto.randomUUID(),
              recipient: mail.to,
              subject: mail.subject,
              body: mail.text,
              createdAt: Date.now(),
            })
          })
          return
        }
        if (env.MAIL_PROVIDER === 'cloudflare') {
          yield* attempt(async () => {
            await env.EMAIL.send({ to: mail.to, from: env.MAIL_FROM, subject: mail.subject, text: mail.text })
          }, 'Email delivery failed. Please try again.')
          return
        }
        if (env.MAIL_PROVIDER !== 'resend' || !env.RESEND_API_KEY)
          return yield* fail('MAIL_NOT_CONFIGURED', 'Email delivery is not configured.', 503)
        yield* attempt(async () => {
          const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            signal: AbortSignal.timeout(10_000),
            headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...mail, from: env.MAIL_FROM }),
          })
          if (!response.ok) throw new Error(`Mail provider returned ${response.status}`)
          await response.body?.cancel()
        }, 'Email delivery failed. Please try again.')
      }),
  })
