import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function FitViewIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M6.25 2.75h-3.5v3.5M11.75 2.75h3.5v3.5M15.25 11.75v3.5h-3.5M6.25 15.25h-3.5v-3.5" />,
}
