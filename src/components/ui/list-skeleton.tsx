import * as stylex from '@stylexjs/stylex'
import { List } from './list'
import { ListItem } from './list-item'
import { ListItemActions } from './list-item-actions'
import { ListItemContent } from './list-item-content'
import { ListItemMedia } from './list-item-media'
import { ListItemTitle } from './list-item-title'
import { ListItemDescription } from './list-item-description'
import { Skeleton } from './skeleton'

const titles = ['38%', '52%', '30%', '46%']
const descriptions = ['60%', '44%', '68%', '50%']

// A List while it loads, row for row the shape of the real one: an optional round media slot, a title and
// an optional description line, and trailing controls given by their widths.
export function ListSkeleton({
  label,
  rows = 3,
  media = false,
  description = true,
  actions = [],
}: {
  label: string
  rows?: number
  media?: boolean
  description?: boolean
  actions?: number[]
}) {
  return (
    <List aria-label={label} aria-busy="true">
      {Array.from({ length: rows }, (_, row) => (
        <ListItem key={row} aria-hidden="true">
          {media && (
            <ListItemMedia>
              <Skeleton shape="circle" width={30} height={30} />
            </ListItemMedia>
          )}
          <ListItemContent>
            <ListItemTitle xstyle={styles.title}>
              <Skeleton width={titles[row % titles.length]} height={12} />
            </ListItemTitle>
            {description && (
              <ListItemDescription xstyle={styles.description}>
                <Skeleton width={descriptions[row % descriptions.length]} height={10} />
              </ListItemDescription>
            )}
          </ListItemContent>
          {actions.length > 0 && (
            <ListItemActions>
              {actions.map((width, index) => (
                <Skeleton key={index} shape="block" width={width} height={28} />
              ))}
            </ListItemActions>
          )}
        </ListItem>
      ))}
    </List>
  )
}

// Spaced like the text lines they stand in for, so a row keeps the height it has once loaded.
const styles = stylex.create({
  title: { minHeight: '1.5em' },
  description: { display: 'flex', alignItems: 'center', minHeight: '1.5em' },
})
