import { DashboardGrid } from '@/components/layout/dashboard-grid'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Button } from '@/components/ui/button'
import { organizations } from '@/modules/organizations/organizations'
import { HomeFirstRun } from './home-first-run'
import { HomeShortenForm } from './home-shorten-form'
import { homeWidgets } from './home-widgets'
import { useHomeGridLayout } from './use-home-grid-layout'

// The composer and checklist render with the page; the widgets follow in rows. Once the viewer has changed
// their layout, the header offers the classic one back.
export function HomePanel() {
  const canCreate = organizations.useCan('links:write')
  const layout = useHomeGridLayout()
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Home</PageHeaderTitle>
        </PageHeaderHeading>
        {layout.customized && (
          <PageHeaderActions>
            <Button variant="ghost" size="sm" onClick={layout.reset}>
              Reset layout
            </Button>
          </PageHeaderActions>
        )}
      </PageHeader>
      {canCreate && <HomeShortenForm />}
      <HomeFirstRun />
      <DashboardGrid widgets={homeWidgets} layout={layout.layout} onChange={layout.change} />
    </>
  )
}
