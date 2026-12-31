// What each stored check failure means, its short label and who can fix it. `dns` falls to whoever controls
// the hostname's DNS. `record` names the setup record that fixes it, when one does.
export const domainIssues: Record<
  string,
  {
    label: string
    cause: string
    fix: string
    fixedBy: 'organization' | 'instance' | 'dns'
    record?: 'ownership' | 'cname'
  }
> = {
  HTTPS_UNREACHABLE: {
    label: 'DNS fail',
    cause: 'The last HTTPS check did not reach Hiko.',
    fix: 'Make sure DNS for this hostname still points to Hiko and its certificate is active.',
    fixedBy: 'dns',
    record: 'cname',
  },
  UNAVAILABLE: {
    label: 'Check failed',
    cause: 'Cloudflare could not be reached during the last check.',
    fix: 'Hiko retries automatically. If this persists, check Cloudflare’s status and the API token.',
    fixedBy: 'instance',
  },
  DOMAIN_PROVIDER_UNAVAILABLE: {
    label: 'Check failed',
    cause: 'Cloudflare could not be reached during the last check.',
    fix: 'Hiko retries automatically. If this persists, check Cloudflare’s status and the API token.',
    fixedBy: 'instance',
  },
  DOMAIN_PROVIDER_FAILED: {
    label: 'Provider error',
    cause: 'Cloudflare rejected the last request.',
    fix: 'Check that the API token can manage Workers custom domains, routes and custom hostnames for this zone.',
    fixedBy: 'instance',
  },
  DOMAIN_PROVIDER_NOT_CONFIGURED: {
    label: 'Not configured',
    cause: 'This instance has no Cloudflare credentials.',
    fix: 'Set CF_ACCOUNT_ID and CF_API_TOKEN, then check again.',
    fixedBy: 'instance',
  },
  DOMAIN_OWNERSHIP_REQUIRED: {
    label: 'Ownership missing',
    cause: 'The ownership TXT record is needed to clean up this hostname.',
    fix: 'Restore the ownership TXT record at your DNS provider, then retry deletion.',
    fixedBy: 'organization',
    record: 'ownership',
  },
  SAAS_NOT_CONFIGURED: {
    label: 'Not configured',
    cause: 'Custom hostnames are not configured on this instance.',
    fix: 'Set CF_SAAS_ZONE_ID and CF_CNAME_TARGET, then check again.',
    fixedBy: 'instance',
  },
  DOMAIN_BOUND_ELSEWHERE: {
    label: 'Bound elsewhere',
    cause: 'The hostname is attached to another Worker.',
    fix: 'Remove that custom domain in Cloudflare, then check again.',
    fixedBy: 'instance',
  },
  ROUTE_CONFLICT: {
    label: 'Route conflict',
    cause: 'Another Worker route overrides this path.',
    fix: 'Remove or narrow the conflicting route in Cloudflare, then check again.',
    fixedBy: 'instance',
  },
  INVALID_ROUTE: {
    label: 'Invalid route',
    cause: 'This path connection has no zone assigned.',
    fix: 'Delete the connection and connect the path again.',
    fixedBy: 'instance',
  },
}
