import type { AuditEntry } from './audit-entry'
import type { AuditDetails } from './audit-details'

type Target = 'none' | 'label' | 'link' | 'domain' | 'earlier-address'
type Phrase = { text: string; target: Target }

const phrases: Record<string, Phrase> = {
  'analytics_share.created': { text: 'Shared a read-only analytics report', target: 'none' },
  'analytics_share.revoked': { text: 'Revoked an analytics share', target: 'none' },
  'link.archived': { text: 'Archived link', target: 'link' },
  'link.restored': { text: 'Restored link', target: 'link' },
  'link.alias_removed': { text: 'Stopped redirecting earlier address', target: 'earlier-address' },
  'link.deleted': { text: 'Deleted link', target: 'label' },
  'domain.connected': { text: 'Connected domain', target: 'domain' },
  'domain.paused': { text: 'Paused domain', target: 'domain' },
  'domain.resumed': { text: 'Resumed domain', target: 'domain' },
  'domain.made_default': { text: 'Set default domain', target: 'domain' },
  'domain.fallback_changed': { text: 'Changed destination for unavailable links', target: 'domain' },
  'domain.deleted': { text: 'Deleted domain', target: 'label' },
  'domain.expired': { text: 'Removed unverified domain', target: 'label' },
  'member.left': { text: 'Left the organization', target: 'none' },
  'member.removed': { text: 'Removed member from the organization', target: 'label' },
  'invitation.resent': { text: 'Resent invitation', target: 'label' },
  'invitation.declined': { text: 'Declined an invitation', target: 'none' },
  'invitation.cancelled': { text: 'Cancelled invitation', target: 'label' },
  'invite_link.revoked': { text: 'Revoked an invite link', target: 'none' },
  'api_key.created': { text: 'Created API key', target: 'label' },
  'api_key.revoked': { text: 'Revoked API key', target: 'label' },
  'api_key.rolled': { text: 'Rolled API key', target: 'label' },
  'utm_template.created': { text: 'Created UTM template', target: 'label' },
  'utm_template.updated': { text: 'Changed UTM template', target: 'label' },
  'utm_template.deleted': { text: 'Deleted UTM template', target: 'label' },
  'link_image.published': { text: 'Uploaded image', target: 'label' },
  'link_image.revoked': { text: 'Removed image', target: 'label' },
  'organization.created': { text: 'Created organization', target: 'label' },
  'organization.renamed': { text: 'Renamed organization', target: 'label' },
}

const fieldNames: Record<string, string> = {
  domainId: 'domain',
  slug: 'short code',
  destination: 'destination',
  title: 'title',
  note: 'note',
  tags: 'tags',
  expiresAt: 'expiry',
  archivedAt: 'archive status',
  ios: 'iOS destination',
  android: 'Android destination',
  geo: 'country rules',
  preview: 'social preview',
  workflow: 'workflow connections',
}
const list = new Intl.ListFormat('en', { type: 'conjunction' })

// Timelines and chart markers share one action phrase and one policy for its supporting target.
export function auditPresentation(
  entry: AuditEntry,
  contextTargetId?: string,
): {
  phrase: string
  target: { kind: 'label' | 'link' | 'domain'; id: string; label: string } | null
} {
  const phrase = describe(entry.action, entry.details)
  const ownLink = entry.action.split('.')[0] === 'link' && entry.targetId === contextTargetId
  if (phrase.target === 'none' || (ownLink && phrase.target !== 'earlier-address'))
    return { phrase: phrase.text, target: null }
  return {
    phrase: phrase.text,
    target: {
      kind: phrase.target === 'earlier-address' ? 'link' : phrase.target,
      id: entry.targetId,
      label: entry.targetLabel || 'an item',
    },
  }
}

function describe(action: string, details: AuditDetails): Phrase {
  switch (action) {
    case 'link.created':
      return { text: details.via === 'import' ? 'Imported link' : 'Created link', target: 'link' }
    case 'link.updated': {
      const fields = list.format((details.changes ?? []).map((field) => fieldNames[field] ?? field))
      return { text: `Changed ${fields || 'details'}`, target: 'link' }
    }
    case 'member.joined':
      return {
        text: details.via === 'invite_link' ? 'Joined with an invite link' : 'Joined from an invitation',
        target: 'none',
      }
    case 'member.role_changed':
      return {
        text: details.role ? `Changed member role to ${details.role}` : 'Changed member role',
        target: 'label',
      }
    case 'invitation.sent':
      return {
        text: details.role ? `Sent invitation with the ${details.role} role` : 'Sent invitation',
        target: 'label',
      }
    case 'invite_link.created':
      return {
        text: `Created an invite link${details.role ? ` for ${details.role}s` : ''}`,
        target: 'none',
      }
    default: {
      const known = Object.hasOwn(phrases, action) ? phrases[action] : undefined
      if (known) return known
      const category = action.split('.')[0]
      const navigable = !action.endsWith('.deleted') && !action.endsWith('.expired')
      return {
        text: action,
        target: navigable && (category === 'link' || category === 'domain') ? category : 'label',
      }
    }
  }
}
