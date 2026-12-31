import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogTrigger } from '@/components/ui/dialog-trigger'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { DialogDescription } from '@/components/ui/dialog-description'
import { organizations } from '@/modules/organizations/organizations'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsShareManager } from './analytics-share-manager'

export function ShareAnalyticsButton({ selection }: { selection: AnalyticsSelection }) {
  const allowed = organizations.useCan('analytics:share')
  if (!allowed) return null
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Share</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share analytics</DialogTitle>
          <DialogDescription>
            Anyone with the link can view this read-only report without signing in.
          </DialogDescription>
        </DialogHeader>
        <AnalyticsShareManager selection={selection} />
      </DialogContent>
    </Dialog>
  )
}
