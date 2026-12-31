import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const addDomain = async (
  organizationId: string,
  input: {
    hostname: string
    provider: 'cloudflare-worker' | 'cloudflare-saas' | 'cloudflare-route'
    basePath?: string
  },
) => (await unwrap(api.organizations({ organizationId }).domains.post(input))).id
