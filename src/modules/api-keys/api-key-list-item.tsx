import { ApiKeyIcon } from '@/components/icons/api-key-icon'
import { Badge } from '@/components/ui/badge'
import { Code } from '@/components/ui/code'
import { formatDate } from '@/components/ui/format-date'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemMedia } from '@/components/ui/list-item-media'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { RelativeTime } from '@/components/ui/relative-time'
import { useNow } from '@/components/ui/use-now'
import { ApiKeyMenu } from './api-key-menu'
import { apiKeys } from './api-keys'
import { keyAccess } from './key-access'
import { keyExtraScopes } from './key-extra-scopes'

// A key with its access, prefix, last use and expiry; only usable keys offer the menu.
export function ApiKeyListItem({ id }: { id: string }) {
  const key = apiKeys.useOne(id)
  const now = useNow()
  if (!key) return null
  const expired = key.expiresAt !== null && key.expiresAt <= now
  return (
    <ListItem>
      <ListItemMedia variant="icon">
        <ApiKeyIcon />
      </ListItemMedia>
      <ListItemContent>
        <ListItemTitle>
          {key.name}
          <Badge>{keyAccess[key.scopes.includes('links:write') ? 'write' : 'read'].label}</Badge>
          {Object.entries(keyExtraScopes).map(
            ([scope, { label }]) => key.scopes.includes(scope) && <Badge key={scope}>{label}</Badge>,
          )}
        </ListItemTitle>
        <ListItemDescription>
          <Code>{key.prefix}…</Code>{' '}
          {key.lastUsedAt ? (
            <>
              Last used <RelativeTime value={key.lastUsedAt} />
            </>
          ) : (
            'Never used'
          )}
          {' · '}
          {key.expiresAt ? `${expired ? 'Expired' : 'Expires'} ${formatDate(key.expiresAt)}` : 'No expiry'}
        </ListItemDescription>
      </ListItemContent>
      <ListItemActions>
        {key.revokedAt ? (
          <Badge>Revoked</Badge>
        ) : expired ? (
          <Badge tone="warning">Expired</Badge>
        ) : (
          <ApiKeyMenu id={id} />
        )}
      </ListItemActions>
    </ListItem>
  )
}
