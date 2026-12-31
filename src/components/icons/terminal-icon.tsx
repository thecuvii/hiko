import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function TerminalIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />,
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />
      <path d="M4.75 6.25L7.5 9l-2.75 2.75M9.5 11.75h3.75" />
    </>
  ),
}
