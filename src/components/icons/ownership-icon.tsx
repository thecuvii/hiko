import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function OwnershipIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M9 1.75l6.25 2.5v4.5c0 3.75-2.75 6.5-6.25 7.5-3.5-1-6.25-3.75-6.25-7.5v-4.5z" />,
  shape: (
    <>
      <path d="M9 1.75l6.25 2.5v4.5c0 3.75-2.75 6.5-6.25 7.5-3.5-1-6.25-3.75-6.25-7.5v-4.5z" />
      <path d="M6.25 8.75l2 2 3.5-3.5" />
    </>
  ),
}
