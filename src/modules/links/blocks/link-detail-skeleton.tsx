import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderSeparator } from '@/components/layout/page-header-separator'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Skeleton } from '@/components/ui/skeleton'
import { VisuallyHidden } from '@/components/ui/visually-hidden'

// The route resolves the link and domain options before revealing the editor. Activity loads in its own
// section, so this placeholder only reserves the page header.
export function LinkDetailSkeleton() {
  return (
    <>
      <PageHeader aria-busy="true" aria-hidden="true">
        <PageHeaderHeading>
          <Skeleton width={56} height={20} />
          <PageHeaderSeparator />
          <PageHeaderTitle>
            <Skeleton width="min(40vw, 180px)" height={22} />
          </PageHeaderTitle>
        </PageHeaderHeading>
      </PageHeader>
      <VisuallyHidden role="status">Loading link</VisuallyHidden>
    </>
  )
}
