import { AndroidIcon } from '@/components/icons/android-icon'
import { CountryIcon } from '@/components/icons/country-icon'
import { DefaultDestinationIcon } from '@/components/icons/default-destination-icon'
import { DeviceIcon } from '@/components/icons/device-icon'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { IosIcon } from '@/components/icons/ios-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { PasswordIcon } from '@/components/icons/password-icon'
import { SocialPreviewIcon } from '@/components/icons/social-preview-icon'
import type { RouteCanvasFlowNode } from '@/modules/links/route-canvas-types'

export function RouteNodeIcon({ node }: { node: Pick<RouteCanvasFlowNode, 'id' | 'data'> }) {
  switch (node.data.responseSource ?? node.data.editorNode ?? node.id) {
    case 'entry':
      return <LinksIcon />
    case 'expiry':
      return <ExpiryIcon />
    case 'password':
      return <PasswordIcon />
    case 'preview':
      return <SocialPreviewIcon />
    case 'device':
      return <DeviceIcon device="mobile" />
    case 'country':
    case 'geo':
      return <CountryIcon />
    case 'ios':
      return <IosIcon />
    case 'android':
      return <AndroidIcon />
    default:
      return <DefaultDestinationIcon />
  }
}
