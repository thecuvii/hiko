import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function CloseIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M4.75 4.75l8.5 8.5m0-8.5l-8.5 8.5" />,
}
