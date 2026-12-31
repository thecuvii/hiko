import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function PauseIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: (
    <>
      <rect x="4.25" y="3.25" width="3" height="11.5" rx="1" />
      <rect x="10.75" y="3.25" width="3" height="11.5" rx="1" />
    </>
  ),
  shape: (
    <>
      <rect x="4.25" y="3.25" width="3" height="11.5" rx="1" />
      <rect x="10.75" y="3.25" width="3" height="11.5" rx="1" />
    </>
  ),
}
