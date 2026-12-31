import { Link } from '@tanstack/react-router'
import { AuditIcon } from '@/components/icons/audit-icon'
import { actorLabel } from './actor-label'
import { auditCategories } from './audit-categories'
import { auditCategoryDisplay } from './audit-category-display'
import { auditPresentation } from './audit-presentation'
import type { AuditEntry } from './audit-entry'
import { AuditEntryRow } from '@/modules/audit/blocks/audit-entry-row'
import { AuditSentenceEmphasis } from '@/modules/audit/blocks/audit-sentence-emphasis'
import { AuditSentenceLink } from '@/modules/audit/blocks/audit-sentence-link'

// The event leads; its actor and target are supporting context. Earlier addresses remain distinct facts.
export function AuditEntryRecord({
  entry,
  organizationId,
  contextTargetId,
}: {
  entry: AuditEntry
  organizationId: string
  contextTargetId?: string
}) {
  const category = auditCategories.find((item) => item === entry.action.split('.')[0])
  const Icon = category ? auditCategoryDisplay[category].icon : AuditIcon
  const presentation = auditPresentation(entry, contextTargetId)
  return (
    <AuditEntryRow
      icon={<Icon />}
      action={presentation.phrase}
      actor={actorLabel({ type: entry.actorType, name: entry.actorName })}
      at={entry.createdAt}
      target={renderTarget(presentation.target, organizationId)}
    />
  )
}

function renderTarget(target: ReturnType<typeof auditPresentation>['target'], organizationId: string) {
  if (!target) return null
  if (target.kind === 'label') return <AuditSentenceEmphasis>{target.label}</AuditSentenceEmphasis>
  return (
    <AuditSentenceLink
      render={
        target.kind === 'link' ? (
          <Link to="/org/$orgId/links/$linkId" params={{ orgId: organizationId, linkId: target.id }} />
        ) : (
          <Link to="/org/$orgId/domains/$domainId" params={{ orgId: organizationId, domainId: target.id }} />
        )
      }
    >
      {target.label}
    </AuditSentenceLink>
  )
}
