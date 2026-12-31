import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ApiKeyIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <circle cx="5.75" cy="12.25" r="3.5" />,
  shape: (
    <>
      <circle cx="5.75" cy="12.25" r="3.5" />
      <path d="M8.25 9.75l7-7M13.25 4.75l1.5 1.5M11.25 6.75l1.25 1.25" />
    </>
  ),
}
