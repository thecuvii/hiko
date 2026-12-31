import * as stylex from '@stylexjs/stylex'
import { AddIcon } from '@/components/icons/add-icon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BackLink } from './back-link'
import { PageHeader } from './page-header'
import { PageHeaderActions } from './page-header-actions'
import { PageHeaderHeading } from './page-header-heading'
import { PageHeaderMeta } from './page-header-meta'
import { PageHeaderSeparator } from './page-header-separator'
import { PageHeaderTitle } from './page-header-title'
import { PagePending } from './page-pending'

export default function PageHeaderPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Links</PageHeaderTitle>
          <PageHeaderMeta>128</PageHeaderMeta>
        </PageHeaderHeading>
        <PageHeaderActions>
          <Button variant="primary">
            <AddIcon />
            New link
          </Button>
        </PageHeaderActions>
      </PageHeader>
      <PageHeader>
        <PageHeaderHeading>
          <BackLink href="#domains">Domains</BackLink>
          <PageHeaderSeparator />
          <PageHeaderTitle>go.example.com</PageHeaderTitle>
          <PageHeaderMeta>
            <Badge tone="success">Active</Badge>
            <Badge>Default</Badge>
          </PageHeaderMeta>
        </PageHeaderHeading>
        <PageHeaderActions>
          <Button>Check now</Button>
        </PageHeaderActions>
      </PageHeader>
      <PagePending title="Domains" status="Loading domains" />
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 32 },
})
