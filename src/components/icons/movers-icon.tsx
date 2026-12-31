import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function MoversIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M1.75 13.25l4.5-4.5 3 3 7-7M12.25 4.75h4v4" />,
}
