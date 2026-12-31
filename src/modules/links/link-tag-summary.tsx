import { Badge } from '@/components/ui/badge'
import { LinkTags } from '@/modules/links/blocks/link-tags'
import { LinkTagsMore } from '@/modules/links/blocks/link-tags-more'
import { LinksTableNoValue } from '@/modules/links/blocks/links-table-no-value'
import { LinksTableTags } from '@/modules/links/blocks/links-table-tags'

// Rows stay one line tall; tags past the second collapse into a count.
const visible = 2

export function LinkTagSummary({ tags }: { tags: readonly string[] }) {
  if (!tags.length) return <LinksTableNoValue label="No tags" />
  const hidden = tags.slice(visible)
  return (
    <LinksTableTags>
      <LinkTags>
        {tags.slice(0, visible).map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
        {hidden.length > 0 && <LinkTagsMore title={hidden.join(', ')}>+{hidden.length}</LinkTagsMore>}
      </LinkTags>
    </LinksTableTags>
  )
}
