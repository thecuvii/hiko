import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function PathRouteIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />,
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />
      <path d="M1.75 6.25h14.5M10.25 8.75l-2 4.5" />
    </>
  ),
}
