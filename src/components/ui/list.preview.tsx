import * as stylex from '@stylexjs/stylex'
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon'
import { DomainsIcon } from '@/components/icons/domains-icon'
import { Avatar } from './avatar'
import { AvatarFallback } from './avatar-fallback'
import { Badge } from './badge'
import { Button } from './button'
import { initial } from './initial'
import { ListItem } from './list-item'
import { ListItemActions } from './list-item-actions'
import { ListItemContent } from './list-item-content'
import { ListItemDescription } from './list-item-description'
import { List } from './list'
import { ListItemMedia } from './list-item-media'
import { ListItemTitle } from './list-item-title'

export default function ListPreview() {
  return (
    <div {...stylex.props(styles.frame)}>
      <List aria-label="Example items">
        <ListItem>
          <ListItemMedia variant="icon">
            <DomainsIcon />
          </ListItemMedia>
          <ListItemContent>
            <ListItemTitle>go.example.com</ListItemTitle>
            <ListItemDescription>CNAME · 12 links</ListItemDescription>
          </ListItemContent>
          <ListItemActions>
            <Badge tone="success">Active</Badge>
            <ChevronRightIcon />
          </ListItemActions>
        </ListItem>
        <ListItem>
          <ListItemMedia>
            <Avatar size="lg">
              <AvatarFallback>{initial('Ada Lovelace')}</AvatarFallback>
            </Avatar>
          </ListItemMedia>
          <ListItemContent>
            <ListItemTitle>
              Ada Lovelace
              <Badge>You</Badge>
            </ListItemTitle>
            <ListItemDescription>ada@example.com</ListItemDescription>
          </ListItemContent>
        </ListItem>
        <ListItem>
          <ListItemContent>
            <ListItemTitle>Sign out other devices</ListItemTitle>
            <ListItemDescription>Ends every session except this one.</ListItemDescription>
          </ListItemContent>
          <ListItemActions>
            <Button size="sm">Sign out others</Button>
          </ListItemActions>
        </ListItem>
      </List>
    </div>
  )
}

// Shown at the width of the settings column, where it is used.
const styles = stylex.create({
  frame: { maxWidth: 720 },
})
