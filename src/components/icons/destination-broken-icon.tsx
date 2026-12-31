import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DestinationBrokenIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />,
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />
      <path d="M1.75 6.25h14.5M7.25 8.75l3.5 3.5m0-3.5l-3.5 3.5" />
    </>
  ),
}
