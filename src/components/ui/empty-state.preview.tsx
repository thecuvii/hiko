import * as stylex from '@stylexjs/stylex'
import { LinksIcon } from '@/components/icons/links-icon'
import { Button } from './button'
import { Card } from './card'
import { EmptyState } from './empty-state'
import { EmptyStateActions } from './empty-state-actions'
import { EmptyStateDescription } from './empty-state-description'
import { EmptyStateIcon } from './empty-state-icon'
import { EmptyStateTitle } from './empty-state-title'

export default function EmptyStatePreview() {
  return (
    <div {...stylex.props(styles.frame)}>
      <Card>
        <EmptyState>
          <EmptyStateIcon>
            <LinksIcon />
          </EmptyStateIcon>
          <EmptyStateTitle>No links found</EmptyStateTitle>
          <EmptyStateDescription>
            Try changing your filters, or create a new short link.
          </EmptyStateDescription>
          <EmptyStateActions>
            <Button variant="primary">New link</Button>
          </EmptyStateActions>
        </EmptyState>
      </Card>
    </div>
  )
}

// Shown at the width of the settings column, where it is used.
const styles = stylex.create({
  frame: { maxWidth: 720 },
})
