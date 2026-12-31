import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DeleteIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M3.75 4.75h10.5v9.5a2 2 0 0 1-2 2h-6.5a2 2 0 0 1-2-2z" />,
  shape: (
    <>
      <path d="M2.25 4.75h13.5M6.75 4.75v-1.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v1.5M7.25 8.25v4.5M10.75 8.25v4.5" />
      <path d="M3.75 4.75V14.25a2 2 0 0 0 2 2h6.5a2 2 0 0 0 2-2V4.75" />
    </>
  ),
}
