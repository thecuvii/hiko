import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function FilterIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M2.25 3.25h13.5l-5 6v5l-3.5 1.5v-6.5z" />,
  shape: <path d="M2.25 3.25h13.5l-5 6v5l-3.5 1.5v-6.5z" />,
}
