import { Link } from '@tanstack/react-router'
import { formatNumber } from '@/components/ui/format-number'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { destinationHost } from '@/modules/links/destination-host'
import { faviconSrc } from '@/modules/links/favicon-src'
import { links } from '@/modules/links/links'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { HomeLinkListItem } from '@/modules/home/blocks/home-link-list-item'
import { HomeLinkListTitle } from '@/modules/home/blocks/home-link-list-title'
import { HomeMoverBar } from '@/modules/home/blocks/home-mover-bar'
import { HomeMoverChange } from '@/modules/home/blocks/home-mover-change'
import { HomeMoverPeriods } from '@/modules/home/blocks/home-mover-periods'
import { HomeMoverIdentity } from '@/modules/home/blocks/home-mover-identity'

// A link whose clicks moved, on one line: its identity and its change as a bar on the list's shared scale,
// with the change at the bar's end; a compact card shows the change alone, a wide one adds both weeks. Both periods' clicks are in the row's title and read out after the change.
export function HomeMover({
  id,
  clicks,
  previous,
  change,
  gain,
  loss,
}: {
  id: string
  clicks: number
  previous: number
  change: number
  // The list's largest gain and loss, which set the shared scale.
  gain: number
  loss: number
}) {
  const organizationId = useOrganizationId()
  const address = links.useAddress(id)
  const link = links.useOne(id)
  if (!address) return null
  const host = link ? destinationHost(link.destination) : null
  const periods = `${formatNumber(clicks)} clicks in the 7 days to yesterday, ${formatNumber(previous)} in the 7 days before`
  return (
    <HomeLinkListItem variant="movers" title={periods}>
      <HomeMoverIdentity icon={<SiteIcon size={20} src={faviconSrc(organizationId, host) ?? undefined} />}>
        <HomeLinkListTitle
          render={<Link to="/org/$orgId/links/$linkId" params={{ orgId: organizationId, linkId: id }} />}
          title={address.label}
        >
          {address.label}
        </HomeLinkListTitle>
      </HomeMoverIdentity>
      <HomeMoverBar change={change} gain={gain} loss={loss} />
      <HomeMoverChange change={change} />
      <HomeMoverPeriods clicks={clicks} previous={previous} />
      <VisuallyHidden>
        {change > 0 ? 'Up' : change < 0 ? 'Down' : 'Unchanged'} {formatNumber(Math.abs(change))}, {periods}
      </VisuallyHidden>
    </HomeLinkListItem>
  )
}
