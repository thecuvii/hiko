import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function RecheckIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: (
    <>
      <path d="M15 9a6 6 0 1 1-1.75-4.25M13.25 1.75v3h-3" />
      <path d="M6.25 9l1.75 1.75 3.5-3.5" />
    </>
  ),
}
