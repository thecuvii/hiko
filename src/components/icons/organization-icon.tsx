import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function OrganizationIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M3.75 16.25V3.75a2 2 0 0 1 2-2h6.5a2 2 0 0 1 2 2v12.5z" />,
  shape: (
    <path d="M3.75 16.25V3.75a2 2 0 0 1 2-2h6.5a2 2 0 0 1 2 2v12.5M1.75 16.25h14.5M7.25 16.25v-3h3.5v3M6.75 5.25h.5M10.75 5.25h.5M6.75 8.75h.5M10.75 8.75h.5" />
  ),
}
