import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function MinusIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M3.75 9h10.5" />,
}
