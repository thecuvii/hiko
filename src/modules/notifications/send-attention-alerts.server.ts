import { Effect, Result } from 'effect'
import { OrganizationRepository } from '@/modules/organizations/organization.repository.server'
import type { AttentionAlert } from './attention-alert'
import { Mailer } from './mail.service.server'

// One email per organization and run lists everything its checks found, so an outage that breaks many links
// at once arrives as one message. Each recipient's delivery succeeds or fails on its own; an organization
// counts as told once any of its owners or admins got the email, and fails with the first error otherwise.
export const sendAttentionAlerts = (env: Cloudflare.Env, alerts: readonly AttentionAlert[]) =>
  Effect.gen(function* () {
    const organizations = yield* OrganizationRepository
    const mailer = yield* Mailer
    const grouped = new Map<string, AttentionAlert[]>()
    for (const alert of alerts)
      grouped.set(alert.organizationId, [...(grouped.get(alert.organizationId) ?? []), alert])
    return yield* Effect.forEach([...grouped], ([org, items]) =>
      Effect.gen(function* () {
        const { name, emails } = yield* organizations.alertRecipients(org)
        const subject = `${items.length === 1 ? 'A problem needs' : `${items.length} problems need`} attention in ${name}`
        const text = [
          `Background checks in ${name} found:`,
          '',
          ...items.flatMap((item) => [`- ${item.line}`, `  ${new URL(item.path, env.APP_URL).href}`]),
          '',
          'You get this email as an owner or admin of this organization.',
        ].join('\n')
        const sent = yield* Effect.forEach(emails, (to) => Effect.result(mailer.send({ to, subject, text })))
        const failure = sent.find(Result.isFailure)
        if (failure && !sent.some(Result.isSuccess)) return yield* Effect.fail(failure.failure)
      }).pipe(
        Effect.result,
        Effect.map((result) => ({ organizationId: org, result })),
      ),
    )
  })
