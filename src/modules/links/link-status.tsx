import { Badge } from '@/components/ui/badge'
import { useNow } from '@/components/ui/use-now'
import { LinkStatusDot } from './blocks/link-status-dot'
import { linkState } from './link-state'
import { linkStateLabels as labels } from './link-state-labels'
import { links } from './links'

const quietTones = { expired: 'warning', archived: 'neutral' } as const

// Quiet mode, used in lists, only calls out links that no longer redirect.
export function LinkStatus({ id, quiet = false }: { id: string; quiet?: boolean }) {
  const link = links.useOne(id)
  const now = useNow()
  if (!link) return null
  const status = linkState(link, now)
  // Sample data stands out wherever a link appears.
  if (status === 'example') return <Badge tone="primary">{labels[status]}</Badge>
  if (quiet) return status === 'active' ? null : <Badge tone={quietTones[status]}>{labels[status]}</Badge>
  return <LinkStatusDot variant={status}>{labels[status]}</LinkStatusDot>
}
