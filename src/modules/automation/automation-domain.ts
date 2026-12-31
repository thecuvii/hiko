import type { OperationOutput } from '@hiko/automation-contract/operation-output'
import type { DomainView } from '@/modules/domains/domain-view'

export function automationDomain(domain: DomainView): OperationOutput<'list_domains'>['items'][number] {
  return {
    id: domain.id,
    hostname: domain.hostname,
    basePath: domain.basePath,
    address: domain.address,
    method: domain.method,
    state: domain.state,
    serving: domain.serving,
    enabled: domain.enabled,
    isDefault: domain.isDefault,
    linkCount: domain.linkCount,
    activeLinkCount: domain.activeLinkCount,
  }
}
