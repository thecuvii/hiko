import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function BrowserIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />,
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />
      <path d="M1.75 6.75h14.5" />
      <circle cx="4.25" cy="4.75" r=".5" fill="currentColor" stroke="none" />
      <circle cx="6.25" cy="4.75" r=".5" fill="currentColor" stroke="none" />
      <path d="M9.75 4.75h3.5M6.75 9l-2 2 2 2M11.25 9l2 2-2 2" />
    </>
  ),
}
