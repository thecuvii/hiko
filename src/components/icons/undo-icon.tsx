import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function UndoIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M6.5 3.75L3.25 7l3.25 3.25M3.5 7h6.25a4.5 4.5 0 0 1 4.5 4.5V14" />,
}
