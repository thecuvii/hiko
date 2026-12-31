import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function AddIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M9 3.75v10.5M3.75 9h10.5" />,
}
