import { Layer } from 'effect'
import { createDb } from './db.server'
import { linkRepositoryD1 } from '@/modules/links/link-repository.d1.server'
import { domainRepositoryD1 } from '@/modules/domains/domain.repository.server'
import { domainProviderCloudflare } from '@/modules/domains/domain-provider.cf.server'
import { analyticsLayer } from '@/modules/analytics/analytics-layer.server'
import { analyticsShareRepositoryD1 } from '@/modules/analytics/analytics-share-repository.d1.server'
import { keyRepositoryD1 } from '@/modules/api-keys/api-key.repository.server'
import { organizationRepositoryD1 } from '@/modules/organizations/organization.repository.server'
import { auditRepositoryD1 } from '@/modules/audit/audit.repository.server'
import { utmTemplateRepositoryD1 } from '@/modules/utm-templates/utm-template.repository.server'
import { workersAiLayer } from '@/modules/assistant/workers-ai-layer.server'
import { linkResolutionCacheKV } from '@/modules/links/link-resolution-cache.kv.server'
import { linkMissCache } from '@/modules/links/link-miss-cache.server'
import { mailerLayer } from '@/modules/notifications/mail.service.server'
import { syncRepositoryD1 } from '@/modules/sync/sync.repository.server'

export const serviceLayers = (bindings: Cloudflare.Env) => {
  const db = createDb(bindings.DB)
  const linkCache = linkResolutionCacheKV(bindings.LINK_RESOLUTION_CACHE)
  return Layer.mergeAll(
    linkRepositoryD1(
      bindings.DB,
      linkCache,
      // The Cache API exists only in the Workers runtime.
      linkMissCache(typeof caches === 'undefined' ? undefined : () => caches.open('hiko-link-resolution')),
      bindings.APP_URL,
    ),
    domainRepositoryD1(db, linkCache),
    domainProviderCloudflare(bindings),
    analyticsLayer(bindings, db),
    analyticsShareRepositoryD1(db),
    keyRepositoryD1(db),
    organizationRepositoryD1(db, bindings.APP_URL),
    auditRepositoryD1(db),
    utmTemplateRepositoryD1(db),
    workersAiLayer(bindings),
    mailerLayer(bindings, db),
    syncRepositoryD1(db),
  )
}
export type Services = Layer.Success<ReturnType<typeof serviceLayers>>
