import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function WindowsIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M2.25 4l13.5-2v14l-13.5-2z" />,
  shape: <path d="M2.25 4l13.5-2v14l-13.5-2zM8.25 3.1v11.8M2.25 9h13.5" />,
}
