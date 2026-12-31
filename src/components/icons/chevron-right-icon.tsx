import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ChevronRightIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M7.25 5.25L11 9l-3.75 3.75" />,
}
