import { ApiKeyIcon } from '@/components/icons/api-key-icon'
import { Section } from '@/components/layout/section'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Alert } from '@/components/ui/alert'
import { AlertAction } from '@/components/ui/alert-action'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { errorMessage } from '@/components/ui/error-message'
import { List } from '@/components/ui/list'
import { ListSkeleton } from '@/components/ui/list-skeleton'
import { ApiKeyListItem } from './api-key-list-item'
import { apiKeys } from './api-keys'

export function ApiKeyList() {
  const { ids, isPending, error, isFetching, refetch } = apiKeys.useAll()
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<ApiKeyIcon />}>Keys</SectionTitle>
        <SectionDescription>
          Keys belong to this organization. Revoked keys stop working immediately.
        </SectionDescription>
      </SectionHeader>
      {error && (
        <Alert>
          <AlertDescription>{errorMessage(error)}</AlertDescription>
          <AlertAction>
            <Button disabled={isFetching} onClick={() => void refetch()}>
              Retry
            </Button>
          </AlertAction>
        </Alert>
      )}
      {ids.length ? (
        <List aria-label="API keys">
          {ids.map((id) => (
            <ApiKeyListItem key={id} id={id} />
          ))}
        </List>
      ) : isPending ? (
        <ListSkeleton label="Loading API keys" media actions={[28]} />
      ) : !error ? (
        <Card>
          <EmptyState>
            <EmptyStateIcon>
              <ApiKeyIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>No API keys</EmptyStateTitle>
            <EmptyStateDescription>
              Create a key to manage links from scripts and other services.
            </EmptyStateDescription>
          </EmptyState>
        </Card>
      ) : null}
    </Section>
  )
}
