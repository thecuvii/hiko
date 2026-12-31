import type { createOrganizationStore } from './create-organization-store'

// The store of the organization open in this tab; the workspace opens one at a time.
export const organizationStores = new Map<string, ReturnType<typeof createOrganizationStore>>()
