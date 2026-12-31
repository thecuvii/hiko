import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { PageHeader } from './page-header'
import { PageHeaderHeading } from './page-header-heading'
import { PageHeaderTitle } from './page-header-title'

// A page whose content decides its layout while it loads: its known title in place, and what is loading for
// assistive technology.
export function PagePending({ title, status }: { title: string; status: string }) {
  return (
    <>
      <PageHeader aria-busy="true">
        <PageHeaderHeading>
          <PageHeaderTitle>{title}</PageHeaderTitle>
        </PageHeaderHeading>
      </PageHeader>
      <VisuallyHidden role="status">{status}</VisuallyHidden>
    </>
  )
}
