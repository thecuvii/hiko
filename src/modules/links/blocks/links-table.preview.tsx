import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Sparkline } from '@/components/charts/sparkline'
import { MoreIcon } from '@/components/icons/more-icon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { RelativeTime } from '@/components/ui/relative-time'
import { TableBody } from '@/components/ui/table-body'
import { TableHeader } from '@/components/ui/table-header'
import { TableRow } from '@/components/ui/table-row'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { LinkClicksCount } from './link-clicks-count'
import { LinkDestinationHealth } from './link-destination-health'
import { LinkDestinationHealthy } from './link-destination-healthy'
import { LinkIdentity } from './link-identity'
import { LinkIdentityCopy } from './link-identity-copy'
import { LinkIdentityDestination } from './link-identity-destination'
import { LinkIdentityMeta } from './link-identity-meta'
import { LinkIdentityTitle } from './link-identity-title'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import { LinkTags } from './link-tags'
import { LinkTagsMore } from './link-tags-more'
import { LinksTableActions } from './links-table-actions'
import { LinksTableCard } from './links-table-card'
import { LinksTableCell } from './links-table-cell'
import { LinksTableHead } from './links-table-head'
import { LinksTableNoValue } from './links-table-no-value'
import { LinksTableShortLink } from './links-table-short-link'
import { LinksTableSkeletonRow } from './links-table-skeleton-row'
import { LinksTableGrid } from './links-table-grid'
import { LinksTableTags } from './links-table-tags'
import { SampleDestinationUrl } from './sample-destination-url'
import { sampleLinks } from './sample-links'

const clicks = ['1.3K', '37', null]
const rules = ['', '', '5 rules']
const states = [
  { value: 'full', label: 'Three links' },
  { value: 'sparse', label: 'One link' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
  { value: 'loading', label: 'Loading' },
] as const
const daily = [
  [
    12, 18, 22, 30, 28, 41, 39, 52, 48, 61, 58, 70, 66, 74, 80, 77, 85, 92, 88, 95, 101, 99, 110, 104, 118,
    112, 120, 126, 131, 128,
  ],
  [3, 0, 1, 2, 0, 0, 4, 1, 0, 2, 1, 0, 0, 3, 1, 2, 0, 1, 0, 0, 2, 1, 0, 3, 1, 0, 2, 1, 0, 1],
  null,
]

// The links table with its three row shapes: a busy link, a quiet one whose destination is missing, and an
// expired link without analytics. Site icons show the fallback illustration, as when a site has none.
export default function LinksTablePreview() {
  const [selected, setSelected] = useState<string[]>(['link-pricing'])
  const selectedIds = new Set(selected)
  const [state, setState] = useState<(typeof states)[number]['value']>('full')
  const rows = state === 'sparse' ? sampleLinks.slice(0, 1) : sampleLinks
  const all = rows.every((row) => selectedIds.has(row.id))
  return (
    <>
      <SegmentedControl
        aria-label="Links table preview state"
        options={states}
        value={state}
        onValueChange={setState}
        xstyle={styles.picker}
      />
      <LinksTableCard>
        {state === 'empty' || state === 'error' ? (
          <EmptyState>
            <EmptyStateTitle>{state === 'empty' ? 'No links yet' : 'Links are unavailable'}</EmptyStateTitle>
            <EmptyStateDescription>
              {state === 'empty'
                ? 'Shorten a URL to create your first link.'
                : 'Could not load links. Try again.'}
            </EmptyStateDescription>
          </EmptyState>
        ) : (
          <LinksTableGrid selectable>
            <TableHeader>
              <TableRow>
                <LinksTableHead variant="check">
                  <Checkbox
                    aria-label="Select all links on this page"
                    disabled={state === 'loading'}
                    checked={all}
                    indeterminate={selected.length > 0 && !all}
                    onCheckedChange={(checked) =>
                      setSelected(checked && !all ? rows.map((link) => link.id) : [])
                    }
                  />
                </LinksTableHead>
                <LinksTableHead>Link</LinksTableHead>
                <LinksTableHead>Tags</LinksTableHead>
                <LinksTableHead>Rules</LinksTableHead>
                <LinksTableHead>Health</LinksTableHead>
                <LinksTableHead variant="trend">
                  <VisuallyHidden>Daily clicks</VisuallyHidden>
                </LinksTableHead>
                <LinksTableHead variant="number">Last 30 days</LinksTableHead>
                <LinksTableHead>
                  <VisuallyHidden>Actions</VisuallyHidden>
                </LinksTableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state === 'loading'
                ? Array.from({ length: 8 }, (_, row) => <LinksTableSkeletonRow key={row} selectable />)
                : rows.map((link, index) => {
                    return (
                      <TableRow key={link.id} selected={selectedIds.has(link.id)}>
                        <LinksTableCell variant="check">
                          <Checkbox
                            aria-label={`Select ${link.hostname}/${link.slug}`}
                            checked={selectedIds.has(link.id)}
                            onCheckedChange={(checked) =>
                              setSelected((current) =>
                                checked ? [...current, link.id] : current.filter((item) => item !== link.id),
                              )
                            }
                          />
                        </LinksTableCell>
                        <LinksTableCell variant="link">
                          <LinkIdentity icon={<SiteIcon />}>
                            <LinkIdentityTitle>
                              <LinksTableShortLink href="#link" domain={link.hostname}>
                                /{link.slug}
                              </LinksTableShortLink>
                              <LinkIdentityCopy
                                value={`https://${link.hostname}/${link.slug}`}
                                label="Copy link"
                              />
                              {link.expiresAt && <Badge tone="warning">Expired</Badge>}
                            </LinkIdentityTitle>
                            <LinkIdentityMeta>
                              <LinkIdentityDestination>
                                <SampleDestinationUrl value={link.destination} />
                              </LinkIdentityDestination>
                              <RelativeTime value={link.createdAt} />
                            </LinkIdentityMeta>
                          </LinkIdentity>
                        </LinksTableCell>
                        <LinksTableCell>
                          {link.tags.length > 0 ? (
                            <LinksTableTags>
                              <LinkTags>
                                {link.tags.slice(0, 2).map((tag) => (
                                  <Badge key={tag}>{tag}</Badge>
                                ))}
                                {link.tags.length > 2 && (
                                  <LinkTagsMore title={link.tags.slice(2).join(', ')}>
                                    +{link.tags.length - 2}
                                  </LinkTagsMore>
                                )}
                              </LinkTags>
                            </LinksTableTags>
                          ) : (
                            <LinksTableNoValue label="No tags" />
                          )}
                        </LinksTableCell>
                        <LinksTableCell variant="rules">
                          {rules[index] ? (
                            <span title="password, expiry, iOS, country DE, country JP">{rules[index]}</span>
                          ) : (
                            <LinksTableNoValue label="No rules" />
                          )}
                        </LinksTableCell>
                        <LinksTableCell variant="health">
                          {index === 1 ? (
                            <LinkDestinationHealth title="Destination not found">404</LinkDestinationHealth>
                          ) : (
                            <LinkDestinationHealthy label="Destination OK" />
                          )}
                        </LinksTableCell>
                        <LinksTableCell variant="trend">
                          {daily[index] && (
                            <Sparkline
                              values={daily[index]}
                              label={`Daily clicks for ${link.hostname}/${link.slug}`}
                            />
                          )}
                        </LinksTableCell>
                        <LinksTableCell variant="number">
                          {clicks[index] ? (
                            <LinkClicksCount count={clicks[index]} unit="clicks" />
                          ) : (
                            <LinksTableNoValue label="Analytics is not set up" />
                          )}
                        </LinksTableCell>
                        <LinksTableCell variant="actions">
                          <LinksTableActions>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`More actions for ${link.slug}`}
                            >
                              <MoreIcon />
                            </Button>
                          </LinksTableActions>
                        </LinksTableCell>
                      </TableRow>
                    )
                  })}
            </TableBody>
          </LinksTableGrid>
        )}
      </LinksTableCard>
    </>
  )
}

const styles = stylex.create({ picker: { flexWrap: 'wrap', maxWidth: '100%' } })
