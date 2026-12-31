import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function SystemThemeIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="1.75" y="2.75" width="14.5" height="9.5" rx="2" />,
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="9.5" rx="2" />
      <path d="M9 12.25v3M5.75 15.25h6.5" />
    </>
  ),
}
