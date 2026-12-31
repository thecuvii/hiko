// Production (null) relies on public-only egress through global_fetch_strictly_public. Development trusts only
// operator-configured exact hostnames, never requester-controlled hosts; any other environment trusts none.
export function localFetchHosts(env: Cloudflare.Env): string[] | null {
  if (env.ENVIRONMENT === 'production') return null
  if (env.ENVIRONMENT !== 'development') return []
  return (env.LINK_METADATA_LOCAL_HOSTS ?? '')
    .split(',')
    .map((host) => host.trim().toLowerCase().replace(/\.$/, ''))
    .filter(Boolean)
}
