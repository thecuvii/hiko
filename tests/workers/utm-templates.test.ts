import { env } from 'cloudflare:workers'
import { Effect } from 'effect'
import { and, eq, like } from 'drizzle-orm'
import { describe, expect, it } from 'vitest'
import { audit } from '@/modules/audit/audit.table'
import { Actor, type ActorInfo } from '@/modules/auth/actor.server'
import { user } from '@/modules/auth/auth.table'
import { organization } from '@/modules/organizations/organization.table'
import type { Role } from '@/modules/organizations/permissions'
import { applyUtmTemplate } from '@/modules/utm-templates/apply-utm-template'
import { createUtmTemplate } from '@/modules/utm-templates/create-utm-template.server'
import { deleteUtmTemplate } from '@/modules/utm-templates/delete-utm-template.server'
import { listUtmTemplates } from '@/modules/utm-templates/list-utm-templates.server'
import { utmTemplate } from '@/modules/utm-templates/utm-template.table'
import {
  UtmTemplateRepository,
  utmTemplateRepositoryD1,
} from '@/modules/utm-templates/utm-template.repository.server'
import { updateUtmTemplate } from '@/modules/utm-templates/update-utm-template.server'
import { AppError } from '@/server/app-error'
import { createDb } from '@/server/db.server'
import { runEffect as executeEffect } from '@/server/run-effect.server'
import { seedOrganization } from './seed-organization'

const db = () => createDb(env.DB)
const values = (name = 'Newsletter', source = 'newsletter') => ({
  name,
  source,
  medium: 'email',
  campaign: 'launch',
  content: '',
  term: '',
})
const actor = (
  organizationId: string,
  role: Role = 'owner',
  scopes: ReadonlyArray<string> | null = null,
): ActorInfo => ({
  type: scopes ? 'api_key' : 'user',
  id: `${organizationId}-${role}`,
  name: 'Tester',
  userId: scopes ? null : organizationId.slice(4),
  organizationId,
  role,
  scopes,
  instanceAdmin: false,
})
const runEffect = <A>(
  organizationId: string,
  effect: Effect.Effect<A, AppError, Actor | UtmTemplateRepository>,
  info = actor(organizationId),
) =>
  executeEffect(
    effect.pipe(Effect.provideService(Actor, info), Effect.provide(utmTemplateRepositoryD1(db()))),
  )
const seed = async (id: string) => {
  const account = {
    id,
    name: id,
    email: `${id}@example.com`,
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await db().insert(user).values(account)
  return seedOrganization(db(), account)
}
const expectAppError = async (promise: Promise<unknown>, code: string, status: number) => {
  try {
    await promise
    throw new Error('Expected an AppError')
  } catch (error) {
    expect(error).toBeInstanceOf(AppError)
    expect(error).toMatchObject({ code, status })
  }
}

describe('UTM template D1 acceptance', () => {
  it('persists trimmed create, ordered list, update and delete', async () => {
    const org = await seed('crud')
    const zulu = await runEffect(org, createUtmTemplate({ ...values('  Zulu  '), medium: '  email ' }))
    const alpha = await runEffect(org, createUtmTemplate(values('Alpha', 'social')))
    expect((await runEffect(org, listUtmTemplates)).map((item) => item.name)).toEqual(['Alpha', 'Zulu'])
    expect((await db().select().from(utmTemplate).where(eq(utmTemplate.id, zulu.id)))[0]).toMatchObject({
      name: 'Zulu',
      medium: 'email',
      version: 1,
    })
    const updated = await runEffect(org, updateUtmTemplate(alpha.id, alpha.version, values('Beta', 'paid')))
    expect(updated).toMatchObject({ name: 'Beta', source: 'paid', version: 2 })
    await runEffect(org, deleteUtmTemplate(zulu.id))
    expect((await runEffect(org, listUtmTemplates)).map((item) => item.name)).toEqual(['Beta'])
    await expectAppError(runEffect(org, deleteUtmTemplate(zulu.id)), 'NOT_FOUND', 404)
  })

  it.each([
    ['empty name', { ...values(), name: '' }],
    ['blank name', { ...values(), name: '   ' }],
    ['all blank values', { ...values(), source: '', medium: ' ', campaign: '', content: '', term: '' }],
    [
      'whitespace-only values',
      { ...values(), source: '  ', medium: '\t', campaign: ' ', content: '', term: '' },
    ],
    ['name over 80 characters', { ...values(), name: 'n'.repeat(81) }],
    ['value over 200 characters', { ...values(), source: 's'.repeat(201) }],
  ])('rejects %s', async (_case, input) => {
    const org = await seed(`invalid-${crypto.randomUUID()}`)
    await expectAppError(runEffect(org, createUtmTemplate(input)), 'INVALID_UTM_TEMPLATE', 400)
    expect(await runEffect(org, listUtmTemplates)).toEqual([])
  })

  it.each(['owner', 'admin'] as const)('allows a %s to manage templates', async (role) => {
    const org = await seed(role)
    const created = await runEffect(org, createUtmTemplate(values()), actor(org, role))
    await runEffect(org, updateUtmTemplate(created.id, 1, values('Changed')), actor(org, role))
    await runEffect(org, deleteUtmTemplate(created.id), actor(org, role))
  })

  it.each(['editor', 'viewer'] as const)('allows a %s to read but not manage templates', async (role) => {
    const org = await seed(role)
    await runEffect(org, createUtmTemplate(values()))
    expect(await runEffect(org, listUtmTemplates, actor(org, role))).toHaveLength(1)
    await expectAppError(
      runEffect(org, createUtmTemplate(values('Nope')), actor(org, role)),
      'FORBIDDEN',
      403,
    )
  })

  it('allows links:read API keys to list but not use organization writes', async () => {
    const org = await seed('key')
    await runEffect(org, createUtmTemplate(values()))
    const key = actor(org, 'owner', ['links:read'])
    expect(await runEffect(org, listUtmTemplates, key)).toHaveLength(1)
    await expectAppError(runEffect(org, createUtmTemplate(values('Nope')), key), 'FORBIDDEN', 403)
  })

  it('isolates lists, id updates and deletes between organizations', async () => {
    const a = await seed('tenant-a')
    const b = await seed('tenant-b')
    const itemA = await runEffect(a, createUtmTemplate(values('Shared', 'a')))
    const itemB = await runEffect(b, createUtmTemplate(values('Shared', 'b')))
    expect((await runEffect(b, listUtmTemplates)).map((item) => item.id)).toEqual([itemB.id])
    await expectAppError(runEffect(b, updateUtmTemplate(itemA.id, 1, values('Stolen'))), 'NOT_FOUND', 404)
    await expectAppError(runEffect(b, deleteUtmTemplate(itemA.id)), 'NOT_FOUND', 404)
    expect(await runEffect(a, listUtmTemplates)).toEqual([itemA])
  })

  it('rejects stale versions without changing the winner', async () => {
    const org = await seed('stale')
    const created = await runEffect(org, createUtmTemplate(values()))
    await runEffect(org, updateUtmTemplate(created.id, 1, values('Winner', 'winner')))
    await expectAppError(
      runEffect(org, updateUtmTemplate(created.id, 1, values('Stale', 'stale'))),
      'UTM_TEMPLATE_CONFLICT',
      409,
    )
    expect(await runEffect(org, listUtmTemplates)).toMatchObject([
      { name: 'Winner', source: 'winner', version: 2 },
    ])
  })

  it('reports an update to a deleted template as not found rather than a conflict', async () => {
    const org = await seed('deleted')
    const created = await runEffect(org, createUtmTemplate(values()))
    await runEffect(org, deleteUtmTemplate(created.id))
    await expectAppError(runEffect(org, updateUtmTemplate(created.id, 1, values('Late'))), 'NOT_FOUND', 404)
  })

  it('maps duplicate names on create and update to 409 and preserves both rows', async () => {
    const org = await seed('duplicate')
    const first = await runEffect(org, createUtmTemplate(values('Same')))
    const second = await runEffect(org, createUtmTemplate(values('Other')))
    await expectAppError(runEffect(org, createUtmTemplate(values('Same'))), 'UTM_TEMPLATE_NAME_TAKEN', 409)
    await expectAppError(
      runEffect(org, updateUtmTemplate(second.id, 1, values('Same'))),
      'UTM_TEMPLATE_NAME_TAKEN',
      409,
    )
    expect(await runEffect(org, listUtmTemplates)).toMatchObject([
      { id: second.id, name: 'Other', version: 1 },
      { id: first.id, name: 'Same', version: 1 },
    ])
  })

  it('enforces exactly 50 templates and atomically admits one of two creates from 49', async () => {
    const org = await seed('cap')
    for (let index = 0; index < 49; index++)
      await runEffect(org, createUtmTemplate(values(`Template ${String(index).padStart(2, '0')}`)))
    const outcomes = await Promise.allSettled([
      runEffect(org, createUtmTemplate(values('Concurrent A'))),
      runEffect(org, createUtmTemplate(values('Concurrent B'))),
    ])
    expect(outcomes.filter((outcome) => outcome.status === 'fulfilled')).toHaveLength(1)
    const rejected = outcomes.find((outcome) => outcome.status === 'rejected') as PromiseRejectedResult
    expect(rejected.reason).toMatchObject({ code: 'UTM_TEMPLATE_LIMIT', status: 409 })
    expect(await runEffect(org, listUtmTemplates)).toHaveLength(50)
    await expectAppError(runEffect(org, createUtmTemplate(values('Fifty one'))), 'UTM_TEMPLATE_LIMIT', 409)
  })

  it('audits each applied change in the same batch, and nothing for rejected ones', async () => {
    const org = await seed('audit')
    const created = await runEffect(org, createUtmTemplate(values('Before')))
    await runEffect(org, updateUtmTemplate(created.id, 1, values('After')))
    await expectAppError(
      runEffect(org, updateUtmTemplate(created.id, 1, values('Stale'))),
      'UTM_TEMPLATE_CONFLICT',
      409,
    )
    await expectAppError(runEffect(org, createUtmTemplate(values('After'))), 'UTM_TEMPLATE_NAME_TAKEN', 409)
    const other = await runEffect(org, createUtmTemplate(values('Other')))
    // The audit insert precedes the update in the batch, so a failed rename must roll it back.
    await expectAppError(
      runEffect(org, updateUtmTemplate(other.id, 1, values('After'))),
      'UTM_TEMPLATE_NAME_TAKEN',
      409,
    )
    await runEffect(org, deleteUtmTemplate(created.id))
    await expectAppError(runEffect(org, deleteUtmTemplate(created.id)), 'NOT_FOUND', 404)
    const entries = await db()
      .select()
      .from(audit)
      .where(and(eq(audit.organizationId, org), like(audit.action, 'utm_template.%')))
    expect(entries.filter((entry) => entry.targetId === other.id)).toEqual([
      expect.objectContaining({ action: 'utm_template.created', targetLabel: 'Other' }),
    ])
    expect(entries.filter((entry) => entry.targetId === created.id)).toHaveLength(3)
    expect(entries.filter((entry) => entry.targetId === created.id)).toEqual(
      expect.arrayContaining(
        ['created', 'updated', 'deleted'].map((change) =>
          expect.objectContaining({
            action: `utm_template.${change}`,
            targetId: created.id,
            targetLabel: change === 'created' ? 'Before' : 'After',
            actorName: 'Tester',
          }),
        ),
      ),
    )
  })

  it('cascades templates when their organization is deleted', async () => {
    const org = await seed('cascade')
    await runEffect(org, createUtmTemplate(values()))
    await db().delete(organization).where(eq(organization.id, org))
    expect(await db().select().from(utmTemplate).where(eq(utmTemplate.organizationId, org))).toEqual([])
  })
})

describe('applyUtmTemplate', () => {
  it('sets every value in place, drops repeats and preserves unrelated parameters and the fragment', () => {
    expect(
      applyUtmTemplate('https://example.com/p?tag=one&utm_source=old&tag=two&raw=%2f&utm_source=older#part', {
        source: 'newsletter',
        medium: '',
        campaign: 'launch',
        content: '',
        term: 'café & tea',
      }),
    ).toBe(
      'https://example.com/p?tag=one&utm_source=newsletter&tag=two&raw=%2f&utm_campaign=launch&utm_term=caf%C3%A9+%26+tea#part',
    )
  })

  it('uses blank values to remove every repeated old key', () => {
    expect(
      applyUtmTemplate('https://example.com/?utm_source=old&utm_source=older&utm_medium=email&keep=1', {
        source: '',
        medium: '',
        campaign: 'new',
        content: '',
        term: '',
      }),
    ).toBe('https://example.com/?keep=1&utm_campaign=new')
  })
})
