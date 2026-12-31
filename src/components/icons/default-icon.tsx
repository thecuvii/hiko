import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DefaultIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M9 2l2 4.75 5.25.5-4 3.5 1.25 5L9 13l-4.5 2.75 1.25-5-4-3.5 5.25-.5z" />,
  shape: <path d="M9 2l2 4.75 5.25.5-4 3.5 1.25 5L9 13l-4.5 2.75 1.25-5-4-3.5 5.25-.5z" />,
}
