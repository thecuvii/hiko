import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function OperatingSystemIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="4.25" y="4.25" width="9.5" height="9.5" rx="1.5" />,
  shape: (
    <>
      <rect x="4.25" y="4.25" width="9.5" height="9.5" rx="1.5" />
      <rect x="7.25" y="7.25" width="3.5" height="3.5" rx=".5" />
      <path d="M6.75 1.75v2.5M11.25 1.75v2.5M6.75 13.75v2.5M11.25 13.75v2.5M1.75 6.75h2.5M1.75 11.25h2.5M13.75 6.75h2.5M13.75 11.25h2.5" />
    </>
  ),
}
