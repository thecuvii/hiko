import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ChevronDownIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M5.25 7.25L9 11l3.75-3.75" />,
}
