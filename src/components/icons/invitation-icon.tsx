import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function InvitationIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="1.75" y="3.75" width="14.5" height="10.5" rx="2" />,
  shape: (
    <>
      <rect x="1.75" y="3.75" width="14.5" height="10.5" rx="2" />
      <path d="M2.25 5.25L9 10l6.75-4.75" />
    </>
  ),
}
