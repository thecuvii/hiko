import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function StatusIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: (
    <>
      <circle cx="9" cy="9" r="7.25" />
      <circle cx="9" cy="9" r="2.5" fill="currentColor" />
    </>
  ),
}
