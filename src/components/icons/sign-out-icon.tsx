import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function SignOutIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M7.25 2.75H4.75a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h2.5z" />,
  shape: <path d="M7.25 2.75H4.75a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h2.5M7.75 9h8.5M13.25 6l3 3-3 3" />,
}
