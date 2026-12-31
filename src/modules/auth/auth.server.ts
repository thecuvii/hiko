import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { emailOTP, organization } from 'better-auth/plugins'
import { Cause, Effect, Option, Schema } from 'effect'
import { createRequestLogger } from 'evlog'
import { createDb, schema } from '@/server/db.server'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { LoggerContext } from '@/server/logger-context.server'
import { recordFailure } from '@/server/record-failure.server'
import { runEffect } from '@/server/run-effect.server'
import { mailerLayer, Mailer } from '@/modules/notifications/mail.service.server'
import { accessControl, authRoles, invitableRoles } from '@/modules/organizations/permissions'
import { isRole } from '@/modules/organizations/is-role'
import { APIError, createAuthMiddleware, getSessionFromCtx, isAPIError } from 'better-auth/api'
import { audit } from '@/modules/audit/audit.table'
import type { AuditDetails } from '@/modules/audit/audit-details'
import { auditValues } from '@/modules/audit/audit-values'
import { attempt } from '@/server/attempt'
import { countRequest } from '@/server/count-request.server'
import { keepsMailLocal } from '@/modules/notifications/keeps-mail-local'
import { personNameFromEmail } from './person-name-from-email'
import { addExamples } from '@/modules/organizations/add-examples.server'
import { organizationRepositoryD1 } from '@/modules/organizations/organization.repository.server'
import { and, eq } from 'drizzle-orm'
import { member, organization as organizationTable } from '@/modules/organizations/organization.table'
import { defaultOrganizationSlug } from '@/modules/organizations/default-organization-slug'
import { ensureDefaultOrganization } from '@/modules/organizations/ensure-default-organization.server'
import { organizationMemberAdapter } from '@/modules/organizations/organization-member-adapter.server'
import { user } from './auth.table'

export function createAuth(env: Cloudflare.Env) {
  const db = createDb(env.DB)
  const organizations = organizationRepositoryD1(db, env.APP_URL)
  const send = (to: string, subject: string, text: string) =>
    runEffect(
      Effect.flatMap(Mailer, (mailer) => mailer.send({ to, subject, text })).pipe(
        Effect.provide(mailerLayer(env, db)),
      ),
    )
  // Post-commit SDK hooks run outside the mutation statement; log rather than fail an already-saved write.
  const auditChange = (
    organizationId: string,
    actor: { id: string; name: string; email: string },
    action: string,
    target: { id: string; label: string },
    details?: AuditDetails,
  ) =>
    runEffect(
      attempt(async () => {
        await db
          .insert(audit)
          .values(
            auditValues(
              organizationId,
              { type: 'user', id: actor.id, name: actor.name || actor.email },
              action,
              target,
              details,
            ),
          )
      }).pipe(Effect.catchCause((cause) => diagnoseFailure('auth.audit', Cause.squash(cause)))),
    )
  const initializeDefault = (person: { id: string; name: string; email: string }): Promise<string> =>
    runEffect(ensureDefaultOrganization(db, auth.api, person))
  const auth = betterAuth({
    appName: 'Hiko',
    baseURL: env.APP_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: organizationMemberAdapter(
      db,
      drizzleAdapter(db, { provider: 'sqlite', schema, transaction: false }),
    ),
    trustedOrigins: [env.APP_URL],
    logger: {
      level: 'error',
      log(level, _message, ...args) {
        if (level !== 'error') return
        // getSession logs the original error here, then replaces it with a cause-less APIError.
        const current = LoggerContext.scope.storage.getStore()
        const log = current ?? createRequestLogger({ requestId: crypto.randomUUID() })
        recordFailure(
          log,
          args.find((arg) => arg instanceof Error),
          'auth',
        )
        if (!current) {
          log.set({ operation: 'auth' })
          log.emit()
        }
      },
    },
    emailAndPassword: { enabled: false },
    rateLimit: {
      enabled: true,
      storage: 'database',
      window: 60,
      max: 60,
      // Each address gets one code a minute (see the before hook); per network the limit leaves room for
      // people sharing one IP. Each code allows 5 attempts. Codes that never leave this machine need no throttle.
      customRules: {
        '/email-otp/send-verification-otp': { window: 60, max: keepsMailLocal(env) ? 60 : 10 },
        '/sign-in/email-otp': { window: 60, max: 10 },
      },
    },
    advanced: {
      // Other apps on the parent domain may also use Better Auth's default cookie names.
      cookiePrefix: 'hiko',
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
    },
    // Email OTP sign-up asks for no name, so new people start with one read from their address.
    databaseHooks: {
      user: {
        create: {
          before: async (person) => ({
            data: { ...person, name: person.name.trim() || personNameFromEmail(person.email) },
          }),
          after: async (person) => {
            await initializeDefault(person)
          },
        },
      },
      session: {
        create: {
          before: async (value) => {
            const person = await runEffect(
              attempt(() => db.select().from(user).where(eq(user.id, value.userId)).get()),
            )
            if (!person) throw new APIError('UNAUTHORIZED', { message: 'User not found.' })
            const defaultOrganizationId = await initializeDefault(person)
            const supplied = 'activeOrganizationId' in value ? value.activeOrganizationId : null
            const active =
              typeof supplied === 'string'
                ? await runEffect(
                    attempt(() =>
                      db
                        .select({ organizationId: member.organizationId })
                        .from(member)
                        .where(and(eq(member.userId, person.id), eq(member.organizationId, supplied)))
                        .get(),
                    ),
                  )
                : null
            return {
              data: { ...value, activeOrganizationId: active?.organizationId ?? defaultOrganizationId },
            }
          },
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (context.path !== '/email-otp/send-verification-otp' || keepsMailLocal(env)) return
        const email = Schema.decodeUnknownOption(Schema.Struct({ email: Schema.String }))(context.body)
        if (Option.isNone(email)) return
        const sent = await runEffect(countRequest(db, `otp:${email.value.email.trim().toLowerCase()}`, 1))
        if (sent > 1)
          throw new APIError('TOO_MANY_REQUESTS', {
            message: 'A code was just sent to this address. Try again in a minute.',
          })
      }),
      after: createAuthMiddleware(async (context) => {
        const actions: Record<string, string> = {
          '/organization/update-member-role': 'member.role_changed',
          '/organization/remove-member': 'member.removed',
          '/organization/leave': 'member.left',
          // A new invitation is audited by afterCreateInvitation; resending skips organization hooks.
          '/organization/invite-member': 'invitation.resent',
        }
        const action = actions[context.path]
        const result: unknown = context.context.returned
        if (!action || isAPIError(result)) return
        if (action === 'invitation.resent' && context.body?.resend !== true) return
        const target =
          context.path === '/organization/remove-member' &&
          result &&
          typeof result === 'object' &&
          'member' in result
            ? result.member
            : result
        const decoded = Schema.decodeUnknownOption(
          Schema.Struct({
            id: Schema.String,
            organizationId: Schema.String,
            role: Schema.optional(Schema.String),
            email: Schema.optional(Schema.String),
            user: Schema.optional(Schema.Struct({ email: Schema.String })),
          }),
        )(target)
        if (Option.isNone(decoded)) return
        // Organization member hooks carry the target user, not the acting user.
        const session = await getSessionFromCtx(context)
        if (session)
          await auditChange(
            decoded.value.organizationId,
            session.user,
            action,
            { id: decoded.value.id, label: decoded.value.user?.email ?? decoded.value.email ?? '' },
            action === 'member.role_changed' ? { role: decoded.value.role } : {},
          )
      }),
    },
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: 300,
        allowedAttempts: 5,
        storeOTP: 'hashed',
        sendVerificationOTP: ({ email, otp }) =>
          send(
            email,
            'Your Hiko sign-in code',
            `Your sign-in code is ${otp}. It expires in 5 minutes. If you did not request it, ignore this email.`,
          ),
      }),
      organization({
        ac: accessControl,
        roles: authRoles,
        creatorRole: 'owner',
        allowUserToCreateOrganization: true,
        // The management API owns atomic organization and example-data cleanup.
        disableOrganizationDeletion: true,
        // Stated in the invitation email.
        invitationExpiresIn: 48 * 60 * 60,
        schema: {
          organization: {
            additionalFields: {
              defaultForUserId: { type: 'string', required: false, input: false },
            },
          },
        },
        organizationHooks: {
          beforeCreateOrganization: async ({ organization: org, user: person }) => {
            const personal = org.slug === defaultOrganizationSlug(person.id)
            if (org.slug?.startsWith('default-') && !personal)
              throw new APIError('BAD_REQUEST', { message: 'This organization slug is reserved.' })
            return { data: { defaultForUserId: personal ? person.id : null } }
          },
          beforeUpdateOrganization: async ({ organization: changes, member: actor }) => {
            if (!changes.slug) return
            const current = await runEffect(
              attempt(() =>
                db
                  .select()
                  .from(organizationTable)
                  .where(eq(organizationTable.id, actor.organizationId))
                  .get(),
              ),
            )
            if (
              changes.slug !== current?.slug &&
              (current?.defaultForUserId || changes.slug.startsWith('default-'))
            )
              throw new APIError('BAD_REQUEST', {
                message: 'A default organization slug cannot be changed or reused.',
              })
          },
          // Default workspaces initialize atomically in ensureDefaultOrganization; others start here.
          afterCreateOrganization: async ({ organization: org, user: actor }) => {
            if (org.defaultForUserId) return
            LoggerContext.scope.storage.getStore()?.set({ organizationId: org.id })
            await auditChange(org.id, actor, 'organization.created', { id: org.id, label: org.name })
            await runEffect(
              addExamples(org.id).pipe(
                Effect.provide(organizations),
                Effect.catchCause((cause) => diagnoseFailure('auth.examples', Cause.squash(cause))),
              ),
            )
          },
          afterUpdateOrganization: async ({ organization: org, user: actor }) => {
            if (org) await auditChange(org.id, actor, 'organization.renamed', { id: org.id, label: org.name })
          },
          // Owner protection, including the default organization's owner, lives in organizationMemberAdapter.
          beforeUpdateMemberRole: async ({ newRole }) => {
            if (!isRole(newRole)) throw new APIError('BAD_REQUEST', { message: 'Choose a supported role.' })
          },
          beforeCreateInvitation: async ({ invitation }) => {
            if (!invitableRoles.some((role) => role === invitation.role))
              throw new APIError('BAD_REQUEST', { message: 'Choose admin, editor or viewer.' })
          },
          afterCreateInvitation: ({ invitation, inviter, organization: org }) =>
            auditChange(
              org.id,
              inviter,
              'invitation.sent',
              { id: invitation.id, label: invitation.email },
              { role: invitation.role },
            ),
          afterAcceptInvitation: ({ member: target, user: actor, organization: org }) =>
            auditChange(
              org.id,
              actor,
              'member.joined',
              { id: target.id, label: actor.email },
              { via: 'invitation' },
            ),
          afterRejectInvitation: ({ invitation, user: actor, organization: org }) =>
            auditChange(org.id, actor, 'invitation.declined', { id: invitation.id, label: invitation.email }),
          afterCancelInvitation: ({ invitation, cancelledBy, organization: org }) =>
            auditChange(org.id, cancelledBy, 'invitation.cancelled', {
              id: invitation.id,
              label: invitation.email,
            }),
        },
        sendInvitationEmail: ({ id, email, organization: org }) =>
          send(
            email,
            `Join ${org.name} on Hiko`,
            `You have been invited to ${org.name}. Sign in with this email and accept within 48 hours: ${env.APP_URL}/invite?invitation=${encodeURIComponent(id)}`,
          ),
      }),
    ],
  })
  return auth
}
