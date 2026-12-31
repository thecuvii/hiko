import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function CommandIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: (
    <path d="M6.75 6.75V4.5a2.25 2.25 0 1 0-2.25 2.25h9a2.25 2.25 0 1 0-2.25-2.25v9a2.25 2.25 0 1 0 2.25-2.25h-9a2.25 2.25 0 1 0 2.25 2.25z" />
  ),
}
