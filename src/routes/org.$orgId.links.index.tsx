import { createFileRoute, stripSearchParams, type SearchSchemaInput } from '@tanstack/react-router'
import { LinksPanel } from '@/modules/links/links-panel'
import { isLinkSort } from '@/modules/links/is-link-sort'
import { isLinkStatus } from '@/modules/links/is-link-status'
import { linkPageSizes } from '@/modules/links/link-status.constants'
import type { LinkFilter } from '@/modules/links/link.schema'
import { linksQueryOptions } from '@/modules/links/links.query'

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined)
const defaults = { tags: '', status: 'all', sort: 'newest', page: 1, pageSize: 25 } as const

export const Route = createFileRoute('/org/$orgId/links/')({
  // Tags stay comma-separated so shared URLs remain readable.
  validateSearch: (search: Record<string, unknown> & SearchSchemaInput) => ({
    search: text(search.search),
    domainId: text(search.domainId),
    tags: text(search.tags) ?? '',
    creator: text(search.creator),
    status: isLinkStatus(search.status) ? search.status : 'all',
    sort: isLinkSort(search.sort) ? search.sort : 'newest',
    page: Number.isFinite(Number(search.page)) ? Math.max(1, Math.floor(Number(search.page))) : 1,
    pageSize: linkPageSizes.find((size) => size === Number(search.pageSize)) ?? 25,
  }),
  search: { middlewares: [stripSearchParams(defaults)] },
  loaderDeps: ({ search }) => search,
  ssr: false,
  // Prefetch without blocking navigation so filter inputs stay responsive while typing.
  loader: ({ context, params, deps }) => {
    void context.queryClient.prefetchQuery(linksQueryOptions(params.orgId, toFilter(deps)))
  },
  component: Page,
})

const toFilter = ({ tags, ...search }: typeof Route.types.fullSearchSchema): LinkFilter => ({
  ...search,
  tags: tags ? tags.split(',') : [],
})

function Page() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <LinksPanel
      filter={toFilter(search)}
      onFilter={({ tags, ...next }) => {
        return navigate({
          search: (previous) => ({ ...previous, ...next, ...(tags && { tags: tags.join(',') }) }),
          replace: true,
        })
      }}
    />
  )
}
