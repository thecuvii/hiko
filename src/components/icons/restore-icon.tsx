import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function RestoreIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M3.25 6.25h11.5v7.5a2 2 0 0 1-2 2h-7.5a2 2 0 0 1-2-2z" />,
  shape: (
    <>
      <rect x="1.75" y="2.25" width="14.5" height="4" rx="1.25" />
      <path d="M3.25 6.25v7.5a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2v-7.5" />
      <path d="M9 13V8.75M7 10.75l2-2 2 2" />
    </>
  ),
}
