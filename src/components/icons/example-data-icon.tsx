import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ExampleDataIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M4.75 11.25h8.5l1.5 2.75a1.5 1.5 0 0 1-1.3 2.25H4.55a1.5 1.5 0 0 1-1.3-2.25z" />,
  shape: (
    <path d="M6.25 1.75h5.5M7.25 1.75v4.75L3.25 14a1.5 1.5 0 0 0 1.3 2.25h8.9a1.5 1.5 0 0 0 1.3-2.25l-4-7.5V1.75M4.75 11.25h8.5" />
  ),
}
