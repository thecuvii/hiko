import { useRef } from 'react'
import { LinksIcon } from '@/components/icons/links-icon'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderMeta } from '@/components/layout/page-header-meta'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateActions } from '@/components/ui/empty-state-actions'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { errorMessage } from '@/components/ui/error-message'
import { formatNumber } from '@/components/ui/format-number'
import { Skeleton } from '@/components/ui/skeleton'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { activeLinkFilters } from './active-link-filters'
import { LinksTableCard } from '@/modules/links/blocks/links-table-card'
import type { LinkFilter } from './link.schema'
import { LinkBulkBar } from './link-bulk-bar'
import { LinkDomainNotice } from './link-domain-notice'
import { LinkPagination } from './link-pagination'
import { LinkToolbar } from './link-toolbar'
import { links } from './links'
import { LinksClicksSummary } from './links-clicks-summary'
import { LinksTable } from './links-table'
import { NewLinkButton } from './new-link-button'

const cleared = {
  search: undefined,
  domainId: undefined,
  tags: [],
  creator: undefined,
  status: 'all',
  page: 1,
} satisfies Partial<LinkFilter>

export function LinksPanel({
  filter,
  onFilter,
}: {
  filter: LinkFilter
  onFilter: (filter: Partial<LinkFilter>) => Promise<void>
}) {
  const organizationId = useOrganizationId()
  const list = links.useAll(filter)
  // The table, the bulk bar and Cmd+K share the selection.
  const { ids, total, page, pageSize, isPending, isUpdating, error } = list
  const { selected, select, toggle } = links.useSelection(ids)
  // Counts and records refresh in place; the order changes only when asked to re-sort.
  const live = links.useLive(filter, ids, !isPending && !isUpdating && !error)
  // While counts are still being computed the line keeps its skeleton rather than claiming there are none.
  const latest = live && !live.counting ? live.clicks : list.counting ? undefined : list.clicks
  const clicks = isPending ? undefined : latest
  const fresh = latest && list.clicks ? latest.total - list.clicks.total : 0
  const ranked = filter.sort === 'clicks' || filter.sort === 'change'
  const note =
    clicks === null
      ? `Analytics is not set up${list.unranked ? ', so links are shown newest first' : ''}`
      : list.unranked
        ? 'Clicks could not be ranked, so links are shown newest first'
        : undefined
  const selectAll = useRef<HTMLButtonElement>(null)
  // Clearing removes the bulk bar, so focus moves to the table instead of falling to the page.
  const clear = () => {
    select([])
    selectAll.current?.focus()
  }
  const filtered = Boolean(filter.search) || Object.values(activeLinkFilters(filter)).some(Boolean)
  const changeFilter = (next: Partial<LinkFilter>) => {
    select([])
    return onFilter(next)
  }
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Links</PageHeaderTitle>
          <PageHeaderMeta>{isPending ? <Skeleton width={32} /> : formatNumber(total)}</PageHeaderMeta>
        </PageHeaderHeading>
        <PageHeaderActions>
          <NewLinkButton />
        </PageHeaderActions>
      </PageHeader>
      <LinkToolbar filter={filter} onChange={(next) => changeFilter({ ...next, page: 1 })} />
      <LinkDomainNotice />
      <LinksClicksSummary
        clicks={clicks}
        updating={isUpdating}
        fresh={fresh}
        note={note}
        onResort={ranked ? list.resort : undefined}
      />
      <LinksTableCard aria-busy={isPending || isUpdating}>
        {error && ids.length > 0 && (
          <Alert>
            <AlertDescription>{errorMessage(error)}</AlertDescription>
          </Alert>
        )}
        {error && ids.length === 0 ? (
          <EmptyState>
            <EmptyStateTitle>Links are unavailable</EmptyStateTitle>
            <EmptyStateDescription>{errorMessage(error)}</EmptyStateDescription>
            <EmptyStateActions>
              <Button onClick={list.resort}>Try again</Button>
            </EmptyStateActions>
          </EmptyState>
        ) : isPending || ids.length > 0 ? (
          <LinksTable
            ids={ids}
            loading={isPending}
            selectAllRef={selectAll}
            selected={selected}
            onSelectAll={(checked) => select(checked ? ids : [])}
            onToggle={toggle}
          />
        ) : filter.status === 'archived' ? (
          <EmptyState>
            <EmptyStateIcon>
              <LinksIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>No archived links</EmptyStateTitle>
            <EmptyStateDescription>
              Archived links stop redirecting. They show up here, where you can restore them or delete them
              forever.
            </EmptyStateDescription>
          </EmptyState>
        ) : filtered ? (
          <EmptyState>
            <EmptyStateIcon>
              <LinksIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>No links match</EmptyStateTitle>
            <EmptyStateDescription>Try another search or fewer filters.</EmptyStateDescription>
            <EmptyStateActions>
              <Button onClick={() => changeFilter(cleared)}>Clear filters</Button>
            </EmptyStateActions>
          </EmptyState>
        ) : (
          <EmptyState>
            <EmptyStateIcon>
              <LinksIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>No links yet</EmptyStateTitle>
            <EmptyStateDescription>Shorten a URL to create your first link.</EmptyStateDescription>
            <EmptyStateActions>
              <NewLinkButton />
            </EmptyStateActions>
          </EmptyState>
        )}
      </LinksTableCard>
      <LinkPagination
        page={page}
        pageSize={pageSize}
        total={total}
        pending={isPending || isUpdating}
        onChange={(next) => changeFilter(next)}
      />
      <LinkBulkBar
        key={`${organizationId}:${JSON.stringify(filter)}`}
        selected={selected}
        archived={filter.status === 'archived'}
        onClear={clear}
      />
    </>
  )
}
