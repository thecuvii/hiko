import { member, organization } from '@/modules/organizations/organization.table'
import type { Database } from '@/server/db.server'

// Gives a test account its own organization as owner, and returns that organization's id.
export async function seedOrganization(db: Database, account: { id: string; name: string }) {
  const id = `org-${account.id}`
  await db.batch([
    db
      .insert(organization)
      .values({ id, name: `${account.name} organization`, slug: id, createdAt: new Date() }),
    db
      .insert(member)
      .values({ id, organizationId: id, userId: account.id, role: 'owner', createdAt: new Date() }),
  ])
  return id
}
