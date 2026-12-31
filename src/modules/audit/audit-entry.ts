import type { fetchAudit } from './fetch-audit'

export type AuditEntry = Awaited<ReturnType<typeof fetchAudit>>['items'][number]
