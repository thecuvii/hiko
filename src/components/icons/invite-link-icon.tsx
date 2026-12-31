import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function InviteLinkIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: (
    <path d="M3.75 4.25h10.5a2 2 0 0 1 2 2v1a1.75 1.75 0 0 0 0 3.5v1a2 2 0 0 1-2 2H3.75a2 2 0 0 1-2-2v-1a1.75 1.75 0 0 0 0-3.5v-1a2 2 0 0 1 2-2z" />
  ),
  shape: (
    <>
      <path d="M3.75 4.25h10.5a2 2 0 0 1 2 2v1a1.75 1.75 0 0 0 0 3.5v1a2 2 0 0 1-2 2H3.75a2 2 0 0 1-2-2v-1a1.75 1.75 0 0 0 0-3.5v-1a2 2 0 0 1 2-2z" />
      <path d="M11.75 6.75v.25M11.75 8.875v.25M11.75 11v.25" />
    </>
  ),
}
