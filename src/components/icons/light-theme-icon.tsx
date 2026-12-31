import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function LightThemeIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <circle cx="9" cy="9" r="3.25" />,
  shape: (
    <>
      <circle cx="9" cy="9" r="3.25" />
      <path d="M9 1.75v1.5M9 14.75v1.5M1.75 9h1.5M14.75 9h1.5M3.87 3.87l1.06 1.06M13.07 13.07l1.06 1.06M3.87 14.13l1.06-1.06M13.07 4.93l1.06-1.06" />
    </>
  ),
}
