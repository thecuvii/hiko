import * as stylex from '@stylexjs/stylex'
import { AddIcon } from '@/components/icons/add-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { BackLink } from '@/components/layout/back-link'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderSeparator } from '@/components/layout/page-header-separator'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { space } from '@/styles/tokens.stylex'
import { LinkDestinationHealth } from './link-destination-health'
import { LinkDetailDestination } from './link-detail-destination'
import { LinkDetailField } from './link-detail-field'
import { LinkDetailHeader } from './link-detail-header'
import { LinkDetailNote } from './link-detail-note'
import { LinkDetailShortLink } from './link-detail-short-link'
import { LinkDetailSubtitle } from './link-detail-subtitle'
import { LinkIdentityCopy } from './link-identity-copy'
import { LinkStatusDot } from './link-status-dot'
import { LinkTags } from './link-tags'
import { SampleDestinationUrl } from './sample-destination-url'

const destination = 'https://www.example.com/blog/spring-launch?utm_source=newsletter&utm_medium=email'
const pricing = 'https://www.example.com/pricing'

// A link's header for an editor, with a title edited but not saved, earlier addresses, a failing destination
// and an empty note to add; then an untitled link for someone who cannot edit, named by its short link.
export default function LinkDetailHeaderPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <LinkDetailHeader>
        <PageHeader>
          <PageHeaderHeading>
            <BackLink href="#links">Links</BackLink>
            <PageHeaderSeparator />
            <PageHeaderTitle>
              <LinkDetailField edited>Spring launch post</LinkDetailField>
            </PageHeaderTitle>
          </PageHeaderHeading>
          <PageHeaderActions>
            <Button>QR code</Button>
            <Button size="icon" aria-label="More actions">
              <MoreIcon />
            </Button>
          </PageHeaderActions>
        </PageHeader>
        <LinkDetailSubtitle>
          <LinkDetailShortLink>
            <LinkDetailField>go.example.com/launch</LinkDetailField>
            <LinkIdentityCopy value="https://go.example.com/launch" label="Copy link" />
            <LinkDetailField aria-label="2 earlier addresses">2 earlier</LinkDetailField>
          </LinkDetailShortLink>
          <LinkStatusDot variant="active">Active</LinkStatusDot>
          <LinkDetailDestination>
            <SampleDestinationUrl value={destination} link />
          </LinkDetailDestination>
          <LinkDestinationHealth>Destination not found, checked 2 hours ago</LinkDestinationHealth>
        </LinkDetailSubtitle>
        <LinkDetailSubtitle>
          <LinkDetailField>
            <LinkTags aria-label="Tags">
              <Badge>launch</Badge>
              <Badge>newsletter</Badge>
            </LinkTags>
          </LinkDetailField>
          <LinkDetailField icon={<AddIcon />}>Note</LinkDetailField>
        </LinkDetailSubtitle>
      </LinkDetailHeader>
      <LinkDetailHeader>
        <PageHeader>
          <PageHeaderHeading>
            <BackLink href="#links">Links</BackLink>
            <PageHeaderSeparator />
            <PageHeaderTitle>go.example.com/pricing</PageHeaderTitle>
            <LinkDetailShortLink>
              <LinkIdentityCopy value="https://go.example.com/pricing" label="Copy link" />
            </LinkDetailShortLink>
          </PageHeaderHeading>
          <PageHeaderActions>
            <Button>QR code</Button>
            <Badge>View only</Badge>
          </PageHeaderActions>
        </PageHeader>
        <LinkDetailSubtitle>
          <LinkStatusDot variant="expired">Expired</LinkStatusDot>
          <LinkDetailDestination>
            <SampleDestinationUrl value={pricing} link />
          </LinkDetailDestination>
        </LinkDetailSubtitle>
        <LinkDetailSubtitle>
          <LinkDetailNote title="Shared with the sales team for the spring quarter">
            Shared with the sales team for the spring quarter
          </LinkDetailNote>
        </LinkDetailSubtitle>
      </LinkDetailHeader>
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: space.xxl },
})
