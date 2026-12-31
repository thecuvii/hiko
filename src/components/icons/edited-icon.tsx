import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function EditedIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: (
    <path d="M6.25 2.25c1.5 0 2.75.5 2.75 2v9.5c0 1.5-1.25 2-2.75 2M11.75 2.25c-1.5 0-2.75.5-2.75 2v9.5c0 1.5 1.25 2 2.75 2M7 9h4" />
  ),
}
