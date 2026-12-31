import { env } from 'cloudflare:workers'
import { Effect } from 'effect'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { localMail } from '@/modules/notifications/mail.table'
import { Mailer, mailerLayer } from '@/modules/notifications/mail.service.server'
import { createDb } from '@/server/db.server'

afterEach(() => vi.unstubAllGlobals())

const message = {
  to: 'mock-recipient@example.invalid',
  subject: 'Mocked provider check',
  text: 'Synthetic delivery content',
}

const sendWith = (send: (mail: unknown) => Promise<void>) => {
  const bindings = {
    ...env,
    APP_URL: 'https://hiko.example.test',
    ENVIRONMENT: 'production',
    MAIL_PROVIDER: 'cloudflare',
    MAIL_FROM: 'notifications@example.invalid',
    EMAIL: { send } as unknown as Cloudflare.Env['EMAIL'],
  }
  const db = createDb(env.DB)
  const result = Effect.runPromise(
    Effect.flatMap(Mailer, (mailer) => mailer.send(message)).pipe(Effect.provide(mailerLayer(bindings, db))),
  )
  return { db, result }
}

describe('Cloudflare email provider with local SDK and HTTP mocks', () => {
  it('sends the exact Cloudflare email payload without using Resend or local capture', async () => {
    const emailSend = vi.fn(async () => undefined)
    const fetchMock = vi.fn(async () => Response.json({ id: 'unexpected' }))
    vi.stubGlobal('fetch', fetchMock)

    const { db, result } = sendWith(emailSend)
    await expect(result).resolves.toBeUndefined()

    expect(emailSend).toHaveBeenCalledOnce()
    expect(emailSend).toHaveBeenCalledWith({
      to: message.to,
      from: 'notifications@example.invalid',
      subject: message.subject,
      text: message.text,
    })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(await db.select().from(localMail)).toEqual([])
  })

  it('maps a Cloudflare email SDK rejection to the public delivery error without local fallback', async () => {
    const emailSend = vi.fn(async () => {
      throw new Error('synthetic provider detail')
    })
    const fetchMock = vi.fn(async () => Response.json({ id: 'unexpected' }))
    vi.stubGlobal('fetch', fetchMock)

    const { db, result } = sendWith(emailSend)
    await expect(result).rejects.toThrow('Email delivery failed. Please try again.')

    expect(emailSend).toHaveBeenCalledOnce()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(await db.select().from(localMail)).toEqual([])
  })
})
