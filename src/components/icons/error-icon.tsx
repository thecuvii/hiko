import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ErrorIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <circle cx="9" cy="9" r="7.25" />,
  shape: (
    <>
      <circle cx="9" cy="9" r="7.25" />
      <path d="M9 5.25v4.5" />
      <circle cx="9" cy="12.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
}
