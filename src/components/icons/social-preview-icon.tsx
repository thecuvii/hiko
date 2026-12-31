import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function SocialPreviewIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M3.75 2.75h10.5a2 2 0 0 1 2 2v4H1.75v-4a2 2 0 0 1 2-2z" />,
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />
      <path d="M1.75 8.75h14.5M4.75 12h6" />
    </>
  ),
}
