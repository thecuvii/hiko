import { Alert } from '@/components/ui/alert'
import { AlertAction } from '@/components/ui/alert-action'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { pluralize } from '@/components/ui/pluralize'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { RelativeTime } from '@/components/ui/relative-time'
import { organizations } from '@/modules/organizations/organizations'
import { LinkAliases } from './blocks/link-aliases'
import { LinkDetailField } from './blocks/link-detail-field'
import { links } from './links'

// Addresses the link used before a short code or domain change, from beside its short link; they still
// redirect here until stopped. A failed lookup stays local so the link remains editable.
export function LinkAliasesPopover({ id, disabled = false }: { id: string; disabled?: boolean }) {
  const { items: aliases, error, isFetching, refetch } = links.useAliases(id)
  const remove = links.useRemoveAlias(id)
  const canEdit = organizations.useCan('links:write')
  if (!aliases?.length && !error) return null
  const label = aliases?.length
    ? pluralize(aliases.length, 'earlier address', 'earlier addresses')
    : 'Earlier addresses unavailable'
  const text = aliases?.length ? `${aliases.length} earlier` : 'Earlier unavailable'
  if (disabled)
    return (
      <LinkDetailField disabled aria-label={label}>
        {text}
      </LinkDetailField>
    )
  return (
    <Popover>
      <PopoverTrigger render={<LinkDetailField aria-label={label} />}>{text}</PopoverTrigger>
      <PopoverContent align="start">
        <LinkAliases
          title="Earlier addresses"
          description="Still redirect here"
          notice={
            error && (
              <Alert>
                <AlertDescription>{errorMessage(error)}</AlertDescription>
                <AlertAction>
                  <Button disabled={isFetching} onClick={() => void refetch()}>
                    Retry
                  </Button>
                </AlertAction>
              </Alert>
            )
          }
        >
          {aliases?.map((alias) => (
            <ListItem key={`${alias.domainId}/${alias.slug}`}>
              <ListItemContent>
                <ListItemTitle>{`${alias.hostname}${alias.basePath}/${alias.slug}`}</ListItemTitle>
                <ListItemDescription>
                  Replaced <RelativeTime value={alias.createdAt} />
                </ListItemDescription>
              </ListItemContent>
              {canEdit && (
                <ListItemActions>
                  <Button
                    variant="link"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate({ domainId: alias.domainId, slug: alias.slug })}
                  >
                    Stop redirecting
                  </Button>
                </ListItemActions>
              )}
            </ListItem>
          ))}
        </LinkAliases>
      </PopoverContent>
    </Popover>
  )
}
