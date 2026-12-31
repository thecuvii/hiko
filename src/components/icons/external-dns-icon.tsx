import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ExternalDnsIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="5.5" rx="1.5" />
      <rect x="1.75" y="9.75" width="14.5" height="5.5" rx="1.5" />
    </>
  ),
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="5.5" rx="1.5" />
      <rect x="1.75" y="9.75" width="14.5" height="5.5" rx="1.5" />
      <path d="M4.75 5.5h.5M4.75 12.5h.5M8.75 5.5h4.5M8.75 12.5h4.5" />
    </>
  ),
}
