import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ClickIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M7.25 7.25l8 3-3.5 1.5-1.5 3.5z" />,
  shape: (
    <>
      <path d="M7.25 7.25l8 3-3.5 1.5-1.5 3.5z" />
      <path d="M2.75 7.25h2" />
      <path d="M3.25 3.25l1.5 1.5" />
      <path d="M7.25 2.75v2" />
    </>
  ),
}
