import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function RedoIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M11.5 3.75L14.75 7l-3.25 3.25M14.5 7H8.25a4.5 4.5 0 0 0-4.5 4.5V14" />,
}
