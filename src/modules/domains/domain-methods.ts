import type { Domain } from './domain.repository.server'
import type { DomainMethod } from './domain-view'

// How a domain connects, in the words shown when choosing one.
export const domainMethods = {
  cname: {
    provider: 'cloudflare-saas',
    label: 'Your DNS provider',
    description: 'Point a subdomain such as go.example.com at Hiko with a CNAME record.',
  },
  zone: {
    provider: 'cloudflare-worker',
    label: 'Domain in this Cloudflare account',
    description: 'Hiko attaches the hostname for you. Instance administrators only.',
  },
  route: {
    provider: 'cloudflare-route',
    label: 'Path on an existing site',
    description: 'Serve links under a path such as example.com/go. Instance administrators only.',
  },
  // Never offered when connecting; new workspaces start with one.
  example: {
    provider: 'example',
    label: 'Example domain',
    description: 'Sample data that never serves links.',
  },
} as const satisfies Record<
  DomainMethod,
  { provider: Domain['provider']; label: string; description: string }
>
