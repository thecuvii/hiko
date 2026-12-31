import { Link } from '@tanstack/react-router'
import { useRef } from 'react'
import { RelativeTime } from '@/components/ui/relative-time'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { DestinationUtmNote } from './blocks/destination-utm-note'
import { LinkIdentity } from './blocks/link-identity'
import { LinkIdentityCopy } from './blocks/link-identity-copy'
import { LinkIdentityDestination } from './blocks/link-identity-destination'
import { LinkIdentityMeta } from './blocks/link-identity-meta'
import { LinkIdentityTitle } from './blocks/link-identity-title'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import { LinksTableShortLink } from './blocks/links-table-short-link'
import { destinationHost } from './destination-host'
import { faviconSrc } from './favicon-src'
import { DestinationUrlDisplay } from './destination-url-display'
import { LinkStatus } from './link-status'
import { LinkUtmPopover } from './link-utm-popover'
import { links } from './links'

// A link as lists show it: the destination's site icon, the short link with copy and status, then where it
// goes, its UTM chip opening the parameters, and when it was created. A brief summary, for lists read at a
// glance, keeps the short link and its status, with copy showing while that line is hovered, over a faint line of
// where it goes, its site icon small beside the destination it belongs to, so the two lines never read as two of
// the same thing, and the one word of its UTM that tells it apart; the destination opens in a new tab, so its
// address can be opened or copied as any link is. Example links never redirect, so they have nothing to copy.
export function LinkSummary({ id, brief = false }: { id: string; brief?: boolean }) {
  const organizationId = useOrganizationId()
  const link = links.useOne(id)
  const address = links.useAddress(id)
  const shortLink = useRef<HTMLAnchorElement>(null)
  if (!link || !address) return null
  const host = destinationHost(link.destination)
  const site = <SiteIcon src={faviconSrc(organizationId, host) ?? undefined} size={brief ? 16 : 32} />
  const copy = !link.example && <LinkIdentityCopy value={address.url} label="Copy link" reveal={brief} />
  return (
    <LinkIdentity icon={brief ? null : site} spaced={brief}>
      <LinkIdentityTitle>
        <LinksTableShortLink
          render={
            <Link
              ref={shortLink}
              to="/org/$orgId/links/$linkId"
              params={{ orgId: organizationId, linkId: id }}
            />
          }
          title={link.title ? `${link.title}, ${address.label}` : address.label}
          domain={`${link.hostname}${link.basePath}`}
        >
          /{link.slug}
        </LinksTableShortLink>
        {!brief && copy}
        <LinkStatus id={id} quiet />
        {/* Waiting for the pointer, copy keeps its room; after the status, that room is never a gap. */}
        {brief && copy}
      </LinkIdentityTitle>
      <LinkIdentityMeta quiet={brief}>
        <LinkIdentityDestination icon={brief && site}>
          <DestinationUrlDisplay
            value={link.destination}
            link={brief}
            renderUtm={({ entries, templates }) =>
              brief ? (
                <DestinationUtmNote entries={entries} templates={templates} />
              ) : (
                <LinkUtmPopover
                  link={link}
                  entries={entries}
                  templates={templates}
                  fallbackFocus={shortLink}
                />
              )
            }
          />
        </LinkIdentityDestination>
        {!brief && <RelativeTime value={link.createdAt} />}
      </LinkIdentityMeta>
    </LinkIdentity>
  )
}
