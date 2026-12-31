import { AppError } from './app-error'

// Nitro attaches bindings to each Request in both workerd dev and production.
// Keep access here, rather than importing cloudflare:workers in product modules.
export function getBindings(request: Request): Cloudflare.Env {
  const runtime = (
    request as Request & {
      runtime?: { cloudflare?: { env?: Cloudflare.Env } }
    }
  ).runtime
  if (!runtime?.cloudflare?.env)
    throw new AppError({
      code: 'RUNTIME_NOT_CONFIGURED',
      message:
        'This build requires the Cloudflare adapters. Node storage and analytics adapters are not configured yet.',
      status: 503,
    })
  return runtime.cloudflare.env
}
