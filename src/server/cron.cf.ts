import { definePlugin } from 'nitro'
import { runMaintenance } from './maintenance.server'

export default definePlugin((app) => {
  app.hooks.hook('cloudflare:scheduled', ({ env, context }) => {
    context.waitUntil(runMaintenance(env as Cloudflare.Env))
  })
})
