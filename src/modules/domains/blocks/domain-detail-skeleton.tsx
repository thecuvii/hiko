import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderSeparator } from '@/components/layout/page-header-separator'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Skeleton } from '@/components/ui/skeleton'
import { VisuallyHidden } from '@/components/ui/visually-hidden'

// Domain state decides whether setup, checks, usage and fallback exist. Reveal that layout after the route
// knows the state, instead of replacing an invented set of sections.
export function DomainDetailSkeleton() {
  return (
    <>
      <PageHeader aria-busy="true" aria-hidden="true">
        <PageHeaderHeading>
          <Skeleton width={72} height={20} />
          <PageHeaderSeparator />
          <PageHeaderTitle>
            <Skeleton width="min(40vw, 180px)" height={22} />
          </PageHeaderTitle>
        </PageHeaderHeading>
      </PageHeader>
      <VisuallyHidden role="status">Loading domain</VisuallyHidden>
    </>
  )
}
