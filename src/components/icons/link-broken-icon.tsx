import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function LinkBrokenIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="1.75" y="4.75" width="14.5" height="8.5" rx="4.25" />,
  shape: <rect x="1.75" y="4.75" width="14.5" height="8.5" rx="4.25" />,
  cut: <path d="M5.25 2.75l7.5 12.5" strokeWidth={3} />,
}
