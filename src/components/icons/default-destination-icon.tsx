import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DefaultDestinationIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M1.75 9h10.5M9.25 6l3 3-3 3M15.25 3.25v11.5" />,
}
