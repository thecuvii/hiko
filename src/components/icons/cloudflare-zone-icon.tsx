import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function CloudflareZoneIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M5.25 14.25a3.5 3.5 0 0 1-.5-6.96 4.75 4.75 0 0 1 9.1 1.2 2.9 2.9 0 0 1-.6 5.76z" />,
  shape: <path d="M5.25 14.25a3.5 3.5 0 0 1-.5-6.96 4.75 4.75 0 0 1 9.1 1.2 2.9 2.9 0 0 1-.6 5.76z" />,
}
