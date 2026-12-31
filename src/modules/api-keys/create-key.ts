import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { KeyScope } from './key-scopes'

export const createKey = (
  organizationId: string,
  input: { name: string; scopes: KeyScope[]; expiresAt?: number },
) => unwrap(api.organizations({ organizationId }).keys.post(input))
