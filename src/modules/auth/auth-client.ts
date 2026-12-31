import { createAuthClient } from 'better-auth/react'
import { emailOTPClient, organizationClient } from 'better-auth/client/plugins'
import { accessControl, authRoles } from '@/modules/organizations/permissions'

export const authClient = createAuthClient({
  plugins: [emailOTPClient(), organizationClient({ ac: accessControl, roles: authRoles })],
})
