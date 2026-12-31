import { drizzle } from 'drizzle-orm/d1'
import * as auth from '@/modules/auth/auth.table'
import * as organizations from '@/modules/organizations/organization.table'
import * as domains from '@/modules/domains/domain.table'
import * as links from '@/modules/links/link.table'
import * as keys from '@/modules/api-keys/api-key.table'
import * as audits from '@/modules/audit/audit.table'
import * as mail from '@/modules/notifications/mail.table'
import * as utmTemplates from '@/modules/utm-templates/utm-template.table'
import * as linkImages from '@/modules/links/link-image-object.table'
import * as analyticsShares from '@/modules/analytics/analytics-share.table'
import * as sync from '@/modules/sync/sync.table'

export const schema = {
  ...auth,
  ...organizations,
  ...domains,
  ...links,
  ...keys,
  ...audits,
  ...mail,
  ...utmTemplates,
  ...linkImages,
  ...analyticsShares,
  ...sync,
}
export const createDb = (binding: D1Database) => drizzle(binding, { schema })
export type Database = ReturnType<typeof createDb>
