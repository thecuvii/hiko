import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ArrangeNodesIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="5.25" y="7.5" width="7.5" height="3" rx="1" />,
  shape: (
    <>
      <rect x="5.25" y="1.75" width="7.5" height="3" rx="1" />
      <rect x="5.25" y="7.5" width="7.5" height="3" rx="1" />
      <rect x="5.25" y="13.25" width="7.5" height="3" rx="1" />
      <path d="M9 4.75V7.5M9 10.5v2.75" />
    </>
  ),
}
