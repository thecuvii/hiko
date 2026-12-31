import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DownloadIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: (
    <path d="M9 1.75v9.5M5.25 7.5L9 11.25l3.75-3.75M2.25 11.75v2.5a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2v-2.5" />
  ),
}
