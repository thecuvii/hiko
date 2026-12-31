// Only deployment-owned fields enter logs; tags and arbitrary environment variables do not.
export function deploymentLogContext(env: Cloudflare.Env) {
  const environment = ['development', 'production'].includes(env.ENVIRONMENT) ? env.ENVIRONMENT : 'unknown'
  const id = env.VERSION_METADATA?.id
  // Compact hex avoids evlog's credit-card matcher on digit-rich UUID segments.
  const version =
    id && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
      ? id.replaceAll('-', '').toLowerCase()
      : undefined
  return { environment, ...(version ? { version } : {}) }
}
