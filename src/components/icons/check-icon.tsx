import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function CheckIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M3.25 9.5l3.5 3.5 8-8" />,
}
