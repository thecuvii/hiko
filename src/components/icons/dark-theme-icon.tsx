import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DarkThemeIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M15.25 10.75A6.5 6.5 0 1 1 7.25 2.75a5.25 5.25 0 0 0 8 8z" />,
  shape: <path d="M15.25 10.75A6.5 6.5 0 1 1 7.25 2.75a5.25 5.25 0 0 0 8 8z" />,
}
