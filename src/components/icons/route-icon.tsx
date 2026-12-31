import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function RouteIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: (
    <path d="M1.75 9h3.5c2.5 0 3-4.25 5.5-4.25h4.75M5.25 9c2.5 0 3 4.25 5.5 4.25h4.75M13.25 2.75l2 2-2 2M13.25 11.25l2 2-2 2" />
  ),
}
