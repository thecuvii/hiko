import { Button } from '@/components/ui/button'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { LinkAliases } from './link-aliases'
import { LinkDetailField } from './link-detail-field'

const aliases = [
  { address: 'go.example.com/spring', replaced: '3 days ago' },
  { address: 'example.link/launch', replaced: '2 weeks ago' },
]

// A link's earlier addresses, opened from beside its short link, with the action editors get on each.
export default function LinkAliasesPreview() {
  return (
    <Popover>
      <PopoverTrigger render={<LinkDetailField aria-label="2 earlier addresses" />}>2 earlier</PopoverTrigger>
      <PopoverContent align="start">
        <LinkAliases title="Earlier addresses" description="Still redirect here">
          {aliases.map((alias) => (
            <ListItem key={alias.address}>
              <ListItemContent>
                <ListItemTitle>{alias.address}</ListItemTitle>
                <ListItemDescription>Replaced {alias.replaced}</ListItemDescription>
              </ListItemContent>
              <ListItemActions>
                <Button variant="link">Stop redirecting</Button>
              </ListItemActions>
            </ListItem>
          ))}
        </LinkAliases>
      </PopoverContent>
    </Popover>
  )
}
