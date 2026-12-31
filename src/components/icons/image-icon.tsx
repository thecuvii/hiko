import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ImageIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M2.25 14.25l5-5 4 4 1.5-1.5 3 3v1H2.25z" />,
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />
      <circle cx="6" cy="6.75" r="1.25" />
      <path d="M2.25 14.25l5-5 4 4M10.25 12.25l1.5-1.5 4 4" />
    </>
  ),
}
