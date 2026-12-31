import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ExternalLinkIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="2.75" y="2.75" width="12.5" height="12.5" rx="2" />,
  shape: (
    <path d="M7.75 2.75h-3a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2v-3M8.75 9.25l7.5-7.5M11.25 1.75h5v5" />
  ),
}
