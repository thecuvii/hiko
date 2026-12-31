import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const createInviteLink = (organizationId: string, role: 'admin' | 'editor' | 'viewer', days: number) =>
  unwrap(api.organizations({ organizationId })['invite-links'].post({ role, days }))
