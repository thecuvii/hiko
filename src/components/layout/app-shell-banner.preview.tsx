import { InfoIcon } from '@/components/icons/info-icon'
import { Button } from '@/components/ui/button'
import { AppShellBanner } from './app-shell-banner'
import { AppShellBannerAction } from './app-shell-banner-action'

// The banner across the top of the workspace, with an icon, a sentence and one small action.
export default function AppShellBannerPreview() {
  return (
    <AppShellBanner aria-label="Notice">
      <InfoIcon />
      <span>This workspace includes example data. Example links never redirect.</span>
      <AppShellBannerAction>
        <Button size="sm">Remove example data</Button>
      </AppShellBannerAction>
    </AppShellBanner>
  )
}
