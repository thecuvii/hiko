import type { OperationOutput } from '@hiko/automation-contract/operation-output'
import type { LinkRecord } from '@/modules/links/link.schema'
import { shortUrl } from '@/modules/links/short-url'

export function automationLinkSummary(link: LinkRecord): OperationOutput<'list_links'>['items'][number] {
  return {
    id: link.id,
    organizationId: link.organizationId,
    domainId: link.domainId,
    hostname: link.hostname,
    basePath: link.basePath,
    slug: link.slug,
    shortUrl: shortUrl(link),
    destination: link.destination,
    title: link.title,
    tags: link.tags,
    passwordProtected: link.passwordProtected,
    archivedAt: link.archivedAt,
    expiresAt: link.expiresAt,
    version: link.version,
    createdAt: link.createdAt,
    updatedAt: link.updatedAt,
    example: link.example,
  }
}
