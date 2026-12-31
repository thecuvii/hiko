import { ExampleDataIcon } from '@/components/icons/example-data-icon'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card-title'
import { Skeleton } from '@/components/ui/skeleton'
import { Step } from '@/components/ui/step'
import { StepDescription } from '@/components/ui/step-description'
import { StepList } from '@/components/ui/step-list'
import { StepTitle } from '@/components/ui/step-title'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { analytics } from '@/modules/analytics/analytics'
import { domains } from '@/modules/domains/domains'
import { links } from '@/modules/links/links'
import { organizations } from '@/modules/organizations/organizations'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { lastWeek } from './last-week'
import { recentLinksFilter } from './recent-links-filter'

// The path from the example workspace to the first real click. It stays until every step is done, or
// until the examples are gone once a domain serves a real link.
export function HomeFirstRun() {
  const organizationId = useOrganizationId()
  const canEditDomains = organizations.useCan('domains:write')
  const canReadAnalytics = organizations.useCan('analytics:read')
  const hasExamples = organizations.useHasExamples()
  const domainList = domains.useAll()
  const recent = links.useAll(recentLinksFilter)
  // Examples are made with the workspace, so any real link is newer than all of them.
  const newest = links.useOne(recent.ids[0])
  const newestClicks = links.useClicks(recent.ids[0] ?? '')
  const summary = analytics.useSummary(lastWeek, { enabled: canReadAnalytics })
  if (domainList.isPending || recent.isPending) return null
  // Settled failures must not invent onboarding from absent data.
  if (domainList.error || recent.error) return null
  const own = domainList.items.find((domain) => domain.state !== 'example')
  const connected = domainList.items.some((domain) => domain.serving)
  const linked = newest ? !newest.example : false
  // Example clicks are simulated, so only a serving domain can bring the first real click.
  const clicked =
    connected && ((summary.data?.current.visits ?? 0) > 0 || (linked && (newestClicks ?? 0) > 0))
  const clickPending = canReadAnalytics && summary.isPending && !clicked
  const done = [true, connected, linked, clicked]
  if (done.every(Boolean) || (!hasExamples && connected && linked)) return null
  // Incomplete domain/link steps already guarantee this card exists. Only the ambiguous final step waits.
  if (connected && linked && clickPending) return null
  const current = done.indexOf(false)
  const status = (step: number) => (done[step] ? 'done' : step === current ? 'current' : 'pending')
  const domainsLink = own ? (
    <Link to="/org/$orgId/domains/$domainId" params={{ orgId: organizationId, domainId: own.id }} />
  ) : (
    <Link to="/org/$orgId/domains" params={{ orgId: organizationId }} />
  )
  return (
    <Card render={<section aria-label="Get started" />}>
      <CardTitle icon={<ExampleDataIcon />}>Get started</CardTitle>
      <StepList aria-label="Get started">
        <Step index={1} status={status(0)}>
          <StepTitle>Look around the example workspace</StepTitle>
          <StepDescription>
            {hasExamples
              ? 'Example links show what Hiko records. They never redirect.'
              : 'The examples are removed.'}
          </StepDescription>
        </Step>
        <Step index={2} status={status(1)}>
          <StepTitle>Connect a domain</StepTitle>
          <StepDescription>
            {connected
              ? 'Your domain serves short links.'
              : own
                ? `Finish setting up ${own.address}.`
                : 'Short links are served from your own domain.'}{' '}
            {!connected && canEditDomains && (
              <Button variant="link" nativeButton={false} render={domainsLink}>
                {own ? 'Open domain' : 'Connect one'}
              </Button>
            )}
          </StepDescription>
        </Step>
        <Step index={3} status={status(2)}>
          <StepTitle>Create your first link</StepTitle>
          <StepDescription>
            {linked ? 'Your first short link is live.' : 'Paste a URL above to shorten it on your domain.'}
          </StepDescription>
        </Step>
        <Step index={4} status={status(3)} aria-busy={clickPending || undefined}>
          <StepTitle>Get your first real click</StepTitle>
          <StepDescription>
            {clickPending ? (
              <>
                <VisuallyHidden role="status">Loading click status</VisuallyHidden>
                <Skeleton width="70%" height={14} />
              </>
            ) : clicked ? (
              'People are clicking your links.'
            ) : (
              'Share a link; its clicks show up here.'
            )}
          </StepDescription>
        </Step>
      </StepList>
    </Card>
  )
}
