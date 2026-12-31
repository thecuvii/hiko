import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ChevronLeftIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M10.75 5.25L7 9l3.75 3.75" />,
}
