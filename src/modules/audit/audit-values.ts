import type { AuditActor } from './audit-actor'
import type { AuditDetails } from './audit-details'

// A complete audit row for an insert.
export const auditValues = (
  organizationId: string,
  actor: AuditActor,
  action: string,
  target: { id: string; label: string },
  details: AuditDetails = {},
) => ({
  id: crypto.randomUUID(),
  organizationId,
  actorType: actor.type,
  actorId: actor.id,
  actorName: actor.name,
  action,
  targetId: target.id,
  targetLabel: target.label,
  details,
  createdAt: Date.now(),
})
