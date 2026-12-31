import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function CopyIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

// A sheet laid over the one it copies.
const outline: IconLayers = {
  shape: <rect x="6.75" y="1.75" width="9.5" height="11" rx="2" />,
  cut: <rect x="1.75" y="5.25" width="9.5" height="11" rx="2" fill="black" strokeWidth={4.5} />,
  mark: <rect x="1.75" y="5.25" width="9.5" height="11" rx="2" fill="currentColor" fillOpacity={0.3} />,
}
