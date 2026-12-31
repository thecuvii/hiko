import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { LinkIdentity } from './blocks/link-identity'
import { LinkIdentityDestination } from './blocks/link-identity-destination'
import { LinkIdentityMeta } from './blocks/link-identity-meta'
import { LinkIdentityTitle } from './blocks/link-identity-title'
import { LinksTableShortLink } from './blocks/links-table-short-link'
import { destinationHost } from './destination-host'
import { displayUrl } from './display-url'
import { faviconSrc } from './favicon-src'

// The link being composed as lists will show it: the destination's site icon, the short link, then where it
// goes. Nothing exists yet, so the short link opens the step that edits it instead of a page.
export function LinkComposerIdentity({
  domain,
  slug,
  destination,
  onEdit,
}: {
  // The domain's address, such as example.com/go.
  domain: string
  slug: string
  destination: string
  onEdit: () => void
}) {
  const organizationId = useOrganizationId()
  const host = destinationHost(destination)
  return (
    <LinkIdentity icon={<SiteIcon src={faviconSrc(organizationId, host) ?? undefined} />}>
      <LinkIdentityTitle>
        <LinksTableShortLink
          render={<button type="button" />}
          aria-label={`Edit ${domain}/${slug || 'generated short code'}`}
          domain={`${domain}/`}
          onClick={onEdit}
        >
          {slug || 'generated on create'}
        </LinksTableShortLink>
      </LinkIdentityTitle>
      <LinkIdentityMeta>
        <LinkIdentityDestination title={destination}>{displayUrl(destination)}</LinkIdentityDestination>
      </LinkIdentityMeta>
    </LinkIdentity>
  )
}
