import type { OperationOutput } from '@hiko/automation-contract/operation-output'
import type { LinkRecord } from '@/modules/links/link.schema'
import { shortUrl } from '@/modules/links/short-url'

export function automationLink(link: LinkRecord): OperationOutput<'get_link'>['item'] {
  return {
    id: link.id,
    organizationId: link.organizationId,
    domainId: link.domainId,
    hostname: link.hostname,
    basePath: link.basePath,
    slug: link.slug,
    shortUrl: shortUrl(link),
    destination: link.destination,
    workflow:
      link.workflow === null
        ? null
        : {
            entry: link.workflow.entry,
            nodes: link.workflow.nodes.map((node) => ({ ...node })),
            edges: link.workflow.edges.map((edge) => ({ ...edge })),
          },
    title: link.title,
    note: link.note,
    tags: link.tags,
    passwordProtected: link.passwordProtected,
    ios: link.ios,
    android: link.android,
    geo: link.geo,
    preview: link.preview,
    archivedAt: link.archivedAt,
    expiresAt: link.expiresAt,
    version: link.version,
    createdAt: link.createdAt,
    updatedAt: link.updatedAt,
    example: link.example,
  }
}
