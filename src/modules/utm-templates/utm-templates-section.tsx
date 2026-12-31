import { UtmTemplateIcon } from '@/components/icons/utm-template-icon'
import { Section } from '@/components/layout/section'
import { SectionActions } from '@/components/layout/section-actions'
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
import { organizations } from '@/modules/organizations/organizations'
import { CreateUtmTemplateButton } from './create-utm-template-button'
import { UtmTemplateListItem } from './utm-template-list-item'
import { utmTemplates } from './utm-templates'

export function UtmTemplatesSection() {
  const canManage = organizations.useCan('organization:update')
  const { ids, isPending, error, isFetching, refetch } = utmTemplates.useAll()
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<UtmTemplateIcon />}>UTM templates</SectionTitle>
        <SectionDescription>
          Saved campaign presets. Editing a template does not change existing links.
        </SectionDescription>
        {canManage && (
          <SectionActions>
            <CreateUtmTemplateButton />
          </SectionActions>
        )}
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
        <List aria-label="UTM templates">
          {ids.map((id) => (
            <UtmTemplateListItem key={id} id={id} />
          ))}
        </List>
      ) : isPending ? (
        <ListSkeleton label="Loading UTM templates" rows={2} actions={canManage ? [44, 28] : []} />
      ) : !error ? (
        <Card>
          <EmptyState>
            <EmptyStateIcon>
              <UtmTemplateIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>No UTM templates</EmptyStateTitle>
            <EmptyStateDescription>
              Create a preset to apply the same campaign values consistently.
            </EmptyStateDescription>
          </EmptyState>
        </Card>
      ) : null}
    </Section>
  )
}
