import * as stylex from '@stylexjs/stylex'
import { Badge } from '@/components/ui/badge'
import { space } from '@/styles/tokens.stylex'
import { LinkTags } from './link-tags'
import { LinkTagsMore } from './link-tags-more'

export default function LinkTagsPreview() {
  return (
    <div {...stylex.props(styles.column)}>
      <LinkTags>
        <Badge>launch</Badge>
      </LinkTags>
      <LinkTags>
        <Badge>launch</Badge>
        <Badge>newsletter</Badge>
      </LinkTags>
      <LinkTags>
        <Badge>events</Badge>
        <Badge>spring</Badge>
        <LinkTagsMore title="paid, partners">+2</LinkTagsMore>
      </LinkTags>
    </div>
  )
}

const styles = stylex.create({
  column: { display: 'flex', flexDirection: 'column', gap: space.sm },
})
