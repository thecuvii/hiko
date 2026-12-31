import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function PasswordIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="3.25" y="7.75" width="11.5" height="8.5" rx="2" />,
  shape: (
    <>
      <rect x="3.25" y="7.75" width="11.5" height="8.5" rx="2" />
      <path d="M5.75 7.75V5.5a3.25 3.25 0 0 1 6.5 0v2.25M9 11.25v1.5" />
    </>
  ),
}
