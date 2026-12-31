import { keepsMailLocal } from '@/modules/notifications/keeps-mail-local'

// Runtime opt-in also supports local built previews; deployed hosts can never enable these operations.
export function devtoolsEnabled(env: Cloudflare.Env): boolean {
  if (env.ENVIRONMENT !== 'development' || env.LOCAL_DEMO_ORGANIZATION_ID !== 'demo-northstar') return false
  try {
    const origin = new URL(env.APP_URL)
    return (
      origin.protocol === 'http:' &&
      origin.hostname === 'localhost' &&
      !origin.username &&
      !origin.password &&
      keepsMailLocal(env)
    )
  } catch {
    return false
  }
}
