import { Text } from '@/components/ui/text'
import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { LinkNodeDetails } from './link-node-details'

// The submitted value stays visible while a save locks its editor.
export function LinkNodeSubmitted({
  node,
  rule,
  draft,
  domains,
}: {
  node: LinkNode
  rule?: string
  draft: LinkDraft
  domains: ReadonlyArray<{ id: string; address: string }>
}) {
  if (node === 'title') return <Text>{draft.title}</Text>
  if (node === 'tags') return <Text>{draft.tags.join(', ')}</Text>
  if (node === 'shortLink')
    return (
      <Text>{`${domains.find((domain) => domain.id === draft.domainId)?.address ?? ''}/${draft.slug}`}</Text>
    )
  return <LinkNodeDetails node={node} rule={rule} draft={draft} />
}
