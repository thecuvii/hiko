import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function AccountIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <circle cx="9" cy="9" r="7.25" />,
  shape: (
    <>
      <circle cx="9" cy="9" r="7.25" />
      <circle cx="9" cy="7.25" r="2.5" />
      <path d="M4.5 14.25c1-2 2.5-3 4.5-3s3.5 1 4.5 3" />
    </>
  ),
}
