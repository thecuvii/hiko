import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { Link } from '@tanstack/react-router'
import { Section } from '@/components/layout/section'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Button } from '@/components/ui/button'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { List } from '@/components/ui/list'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { pluralize } from '@/components/ui/pluralize'
import { Skeleton } from '@/components/ui/skeleton'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { domains } from './domains'
import { formatPerDay } from './format-per-day'
import { DomainUsageTraffic } from '@/modules/domains/blocks/domain-usage-traffic'

// Where to find the domain's links and their clicks.
export function DomainUsage({ id }: { id: string }) {
  const organizationId = useOrganizationId()
  const domain = domains.useOne(id)
  const traffic = domains.useTraffic(id)
  if (!domain) return null
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<AnalyticsIcon />}>Usage</SectionTitle>
      </SectionHeader>
      <List aria-label="Usage">
        <ListItem>
          <ListItemContent>
            <ListItemTitle>{pluralize(domain.linkCount, 'link')}</ListItemTitle>
            {domain.isDefault && (
              <ListItemDescription>New links use this domain by default.</ListItemDescription>
            )}
          </ListItemContent>
          <ListItemActions>
            <Button
              variant="link"
              nativeButton={false}
              render={
                <Link to="/org/$orgId/links" params={{ orgId: organizationId }} search={{ domainId: id }} />
              }
            >
              View links
            </Button>
          </ListItemActions>
        </ListItem>
        <ListItem>
          <ListItemContent>
            <ListItemTitle>Analytics</ListItemTitle>
            <ListItemDescription>Across this domain’s links, last 7 days.</ListItemDescription>
            <ListItemDescription>
              <DomainUsageTraffic>
                {traffic === undefined ? (
                  <Skeleton width={100} />
                ) : traffic ? (
                  formatPerDay(traffic.perDay)
                ) : (
                  'Unavailable'
                )}
              </DomainUsageTraffic>
            </ListItemDescription>
          </ListItemContent>
          <ListItemActions>
            <Button
              variant="link"
              nativeButton={false}
              render={
                <Link
                  to="/org/$orgId/analytics"
                  params={{ orgId: organizationId }}
                  search={{ range: '7d', domainId: id }}
                />
              }
            >
              View analytics
            </Button>
          </ListItemActions>
        </ListItem>
      </List>
    </Section>
  )
}
