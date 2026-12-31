import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function SelectorIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M5.75 6.75L9 3.5l3.25 3.25m-6.5 4.5L9 14.5l3.25-3.25" />,
}
