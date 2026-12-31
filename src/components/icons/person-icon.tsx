import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function PersonIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: (
    <>
      <circle cx="9" cy="5.5" r="3.25" />
      <path d="M3.25 15.75C3.25 12.5 5.75 10.75 9 10.75s5.75 1.75 5.75 5z" />
    </>
  ),
  shape: (
    <>
      <circle cx="9" cy="5.5" r="3.25" />
      <path d="M3.25 15.75C3.25 12.5 5.75 10.75 9 10.75s5.75 1.75 5.75 5z" />
    </>
  ),
}
