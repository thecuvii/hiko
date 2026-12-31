import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DestinationArrowIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

// Turns down from the short link, then right to where it sends visitors.
const outline: IconLayers = {
  shape: <path d="M4.75 3.75v5.5a3 3 0 0 0 3 3h6.5M11.25 9.25l3 3-3 3" />,
}
