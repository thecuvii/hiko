import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function MoreIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: (
    <>
      <circle cx="3.75" cy="9" r="1.25" fill="currentColor" stroke="none" />
      <circle cx="9" cy="9" r="1.25" fill="currentColor" stroke="none" />
      <circle cx="14.25" cy="9" r="1.25" fill="currentColor" stroke="none" />
    </>
  ),
}
