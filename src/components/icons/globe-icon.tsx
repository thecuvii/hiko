import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function GlobeIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <circle cx="9" cy="9" r="7.25" />,
  shape: (
    <>
      <circle cx="9" cy="9" r="7.25" />
      <ellipse cx="9" cy="9" rx="3.25" ry="7.25" />
      <path d="M1.75 9h14.5" />
    </>
  ),
}
