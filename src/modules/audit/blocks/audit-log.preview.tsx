import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { Toolbar } from '@/components/ui/toolbar'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { List } from '@/components/ui/list'
import { AuditEntryRecord } from '@/modules/audit/audit-entry-record'
import type { AuditEntry } from '@/modules/audit/audit-entry'
import { AuditFilterTrigger } from './audit-filter-trigger'
import { AuditLog } from './audit-log'
import { AuditLogLoadMore } from './audit-log-load-more'
import { content, space, text } from '@/styles/tokens.stylex'

const categories = [
  { value: '', label: 'All activity' },
  { value: 'link', label: 'Links' },
  { value: 'domain', label: 'Domains' },
  { value: 'member', label: 'Members' },
]

const people = [
  { value: '', label: 'Everyone' },
  { value: 'ada', label: 'Ada Lovelace' },
  { value: 'grace', label: 'Grace Hopper' },
  { value: 'automation', label: 'API key' },
  { value: 'system', label: 'Hiko' },
]

const observedAt = Date.now()
const contextTargetId = 'fictional-launch'
const entries: AuditEntry[] = [
  {
    id: 'fictional-update',
    actorType: 'user',
    actorId: 'ada',
    actorName: 'Ada Lovelace',
    action: 'link.updated',
    targetId: contextTargetId,
    targetLabel: 'go.example.com/launch',
    details: { changes: ['destination', 'tags'] },
    createdAt: observedAt - 180_000,
  },
  {
    id: 'fictional-join',
    actorType: 'user',
    actorId: 'grace',
    actorName: 'Grace Hopper',
    action: 'member.joined',
    targetId: 'grace',
    targetLabel: 'Grace Hopper',
    details: { via: 'invite_link' },
    createdAt: observedAt - 86_400_000,
  },
  {
    id: 'fictional-import',
    actorType: 'api_key',
    actorId: 'automation',
    actorName: 'WeeklyCampaignImportForTheInternationalProductLaunchAndCustomerNewsletter',
    action: 'link.created',
    targetId: contextTargetId,
    targetLabel: 'go.example.com/campaigns/international-product-launch-and-customer-newsletter',
    details: { via: 'import' },
    createdAt: observedAt - 2 * 86_400_000,
  },
  {
    id: 'fictional-role',
    actorType: 'user',
    actorId: 'ada',
    actorName: 'Ada Lovelace',
    action: 'member.role_changed',
    targetId: 'fictional-member',
    targetLabel: 'international-product-design-and-development-team@example.com',
    details: { role: 'viewer' },
    createdAt: observedAt - 3 * 86_400_000,
  },
  {
    id: 'fictional-fields',
    actorType: 'user',
    actorId: 'ada',
    actorName: 'Ada Augusta King Countess of Lovelace',
    action: 'link.updated',
    targetId: contextTargetId,
    targetLabel: 'go.example.com/launch',
    details: { changes: ['destination', 'ios', 'android', 'geo', 'preview', 'expiresAt'] },
    createdAt: observedAt - 4 * 86_400_000,
  },
  {
    id: 'fictional-earlier-address',
    actorType: 'user',
    actorId: 'ada',
    actorName: 'Ada Lovelace',
    action: 'link.alias_removed',
    targetId: contextTargetId,
    targetLabel: 'old.example.com/previous-launch',
    details: {},
    createdAt: observedAt - 5 * 86_400_000,
  },
  {
    id: 'fictional-own-link-deleted',
    actorType: 'user',
    actorId: 'ada',
    actorName: 'Ada Lovelace',
    action: 'link.deleted',
    targetId: contextTargetId,
    targetLabel: 'go.example.com/launch',
    details: {},
    createdAt: observedAt - 6 * 86_400_000,
  },
  {
    id: 'fictional-deleted',
    actorType: 'user',
    actorId: 'ada',
    actorName: 'Ada Lovelace',
    action: 'link.deleted',
    targetId: 'fictional-deleted-link',
    targetLabel: 'go.example.com/retired-launch',
    details: {},
    createdAt: observedAt - 6 * 86_400_000,
  },
  {
    id: 'fictional-expired',
    actorType: 'system',
    actorId: '',
    actorName: '',
    action: 'domain.expired',
    targetId: 'fictional-old-domain',
    targetLabel: 'old.example.com',
    details: {},
    createdAt: observedAt - 9 * 86_400_000,
  },
]

// Fictional facts exercise the actual record in organization-wide and fixed-link contexts.
export default function AuditLogPreview() {
  const [category, setCategory] = useState('')
  const [person, setPerson] = useState('')
  const filtered = entries.filter(
    (entry) =>
      (!category || entry.action.startsWith(`${category}.`)) &&
      (!person || (person === 'system' ? entry.actorType === 'system' : entry.actorId === person)),
  )
  return (
    <div {...stylex.props(styles.page)}>
      <p {...stylex.props(styles.label)}>Organization audit · Fictional data</p>
      <Toolbar aria-label="Audit filters">
        <Select items={categories} value={category} onValueChange={(value) => setCategory(value ?? '')}>
          <ToolbarButton render={<AuditFilterTrigger aria-label="Category" />}>
            <SelectValue />
          </ToolbarButton>
          <SelectContent>
            {categories.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select items={people} value={person} onValueChange={(value) => setPerson(value ?? '')}>
          <ToolbarButton render={<AuditFilterTrigger aria-label="Person or key" />}>
            <SelectValue />
          </ToolbarButton>
          <SelectContent>
            {people.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Toolbar>
      <AuditLog>
        <List aria-label="Activity">
          {filtered.map((entry) => (
            <AuditEntryRecord key={entry.id} entry={entry} organizationId="fictional-organization" />
          ))}
        </List>
        <AuditLogLoadMore>
          <Button>Load more</Button>
        </AuditLogLoadMore>
      </AuditLog>
      <section {...stylex.props(styles.narrow)}>
        <p {...stylex.props(styles.label)}>Link changes · 320px · Fictional data</p>
        <AuditLog>
          <List aria-label="Changes to the fictional launch link">
            {entries
              .filter((entry) => entry.targetId === contextTargetId)
              .map((entry) => (
                <AuditEntryRecord
                  key={entry.id}
                  entry={entry}
                  organizationId="fictional-organization"
                  contextTargetId={contextTargetId}
                />
              ))}
          </List>
        </AuditLog>
      </section>
    </div>
  )
}

const styles = stylex.create({
  // Settings pages share the 720px column and the page's section gap.
  page: { display: 'flex', flexDirection: 'column', gap: space.xl, maxWidth: 720 },
  label: { margin: 0, fontSize: text.sm, color: content.secondary },
  narrow: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    width: 320,
    maxWidth: '100%',
    minWidth: 0,
  },
})
