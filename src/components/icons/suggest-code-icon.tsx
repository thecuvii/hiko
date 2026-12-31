import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function SuggestCodeIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M9.25 7.25l2.25 2.25 1.5-1.5a1.59 1.59 0 0 0-2.25-2.25z" />,
  shape: (
    <path d="M2.75 14.25l8.5-8.5a1.59 1.59 0 0 1 2.25 2.25L5 16.5a1.59 1.59 0 0 1-2.25-2.25zM9.25 7.75l2 2M14.75 1.75v1.5M16.25 6.25h-1.5M10.25 2.25l.75 1" />
  ),
}
