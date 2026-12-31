import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function CountryIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M3.75 2.75h9.5l-2 3.25 2 3.25h-9.5z" />,
  shape: <path d="M3.75 16.25V2.25M3.75 2.75h9.5l-2 3.25 2 3.25h-9.5" />,
}
