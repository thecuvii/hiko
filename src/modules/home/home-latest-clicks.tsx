import { useState } from 'react'
import { formatDistanceStrict } from 'date-fns'
import { DashboardCard } from '@/components/layout/dashboard-card'
import { DashboardNotice } from '@/components/layout/dashboard-notice'
import { pluralize } from '@/components/ui/pluralize'
import { useNow } from '@/components/ui/use-now'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { analytics } from '@/modules/analytics/analytics'
import { analyticsNotSetUp } from '@/modules/analytics/analytics-not-set-up'
import { HomeClickRhythm } from '@/modules/home/blocks/home-click-rhythm'
import { HomeClickTime } from '@/modules/home/blocks/home-click-time'
import { HomeLatestRecordsButton } from '@/modules/home/blocks/home-latest-records-button'
import { HomeRecentClick } from '@/modules/home/blocks/home-recent-click'
import { HomeRecentClicks } from '@/modules/home/blocks/home-recent-clicks'
import { HomeRecentClicksSkeleton } from '@/modules/home/blocks/home-recent-clicks-skeleton'

// Every row of the observed response, at most the provider's latest 20, kept while it is read, including rows
// that newer clicks have since pushed out. These samples have no replay identity, so updates never claim an
// exact number of new clicks.
export function HomeLatestClicks() {
  const recent = analytics.useRecentClicks()
  const latest = recent.data?.available ? recent.data : undefined
  const [snapshot, setSnapshot] = useState(latest)
  if (!snapshot && latest) setSnapshot(latest)
  const items = snapshot?.items ?? []
  const changed = latest && snapshot && JSON.stringify(latest.items) !== JSON.stringify(snapshot.items)
  const now = useNow(30_000)
  const oldest = items.length > 0 ? Math.min(...items.map((click) => click.at)) : null
  const end = oldest === null ? now : Math.max(now, oldest)
  const since = oldest === null ? null : formatDistanceStrict(oldest, end)
  return (
    <DashboardCard
      busy={recent.isPending}
      description={since && `The latest ${pluralize(items.length, 'click')}, over ${since}`}
      actions={changed && <HomeLatestRecordsButton onClick={() => setSnapshot(latest)} />}
    >
      <VisuallyHidden aria-live="polite">
        {changed ? 'Updated click records are available.' : ''}
      </VisuallyHidden>
      <HomeRecentClicks
        label="Latest clicks"
        rhythm={
          oldest !== null && (
            <HomeClickRhythm times={items.map((click) => click.at)} now={end} since={`${since} ago`} />
          )
        }
        empty={
          snapshot ? (
            items.length === 0 && (
              <DashboardNotice title="No clicks in this snapshot">
                Newer clicks show here as they come in.
              </DashboardNotice>
            )
          ) : recent.isPending ? (
            <HomeRecentClicksSkeleton />
          ) : recent.error ? (
            <DashboardNotice tone="error" title="Could not load the latest clicks" />
          ) : !recent.data?.available ? (
            <DashboardNotice title={analyticsNotSetUp}>Each click shows here once it is.</DashboardNotice>
          ) : (
            <DashboardNotice title="No clicks in the last 90 days">
              Each click on your links shows here as it comes in.
            </DashboardNotice>
          )
        }
      >
        {items.map((click) => (
          <HomeRecentClick
            key={click.key}
            link={click.link}
            country={click.country}
            countryCode={click.countryCode}
            device={click.device}
            os={click.os}
            route={click.rule ?? undefined}
            referrer={click.referrer}
            referrerFaviconSrc={click.referrerFaviconSrc}
            time={
              <HomeClickTime
                at={click.at}
                place={click.city ? `${click.city}, ${click.country}` : click.country}
                timeZone={click.timeZone}
              />
            }
          />
        ))}
      </HomeRecentClicks>
    </DashboardCard>
  )
}
