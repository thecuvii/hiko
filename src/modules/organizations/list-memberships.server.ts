import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { isRole } from './is-role'
import { OrganizationRepository } from './organization.repository.server'

// The organizations a person belongs to and the one their session opens: the active selection while it is still
// among them, otherwise their own default organization, which creating the session ensured.
export const listMemberships = (userId: string, activeOrganizationId: string | null | undefined) =>
  Effect.gen(function* () {
    const organizations = (yield* (yield* OrganizationRepository).memberships(userId)).flatMap((org) =>
      isRole(org.role) ? [{ ...org, role: org.role }] : [],
    )
    const open =
      organizations.find((org) => org.id === activeOrganizationId) ??
      organizations.find((org) => org.defaultForUserId === userId)
    if (!open)
      return yield* fail('DEFAULT_ORGANIZATION_UNAVAILABLE', 'Your default organization is unavailable.', 503)
    return { organizations, organizationId: open.id }
  })
