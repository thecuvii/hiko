import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function RollKeyIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <circle cx="4.75" cy="10.75" r="2.75" />,
  shape: (
    <>
      <circle cx="4.75" cy="10.75" r="2.75" />
      <path d="M6.75 8.75l6-6M11 4.5l1.5 1.5M9 6.5l1.25 1.25" />
    </>
  ),
  cut: <circle cx="13.5" cy="13.5" r="2.75" fill="black" strokeWidth={4.5} />,
  mark: (
    <>
      <path d="M16.25 13.5a2.75 2.75 0 1 1-2.75-2.75h.75" />
      <path d="M13.25 9.25l1.5 1.5-1.5 1.5" />
    </>
  ),
}
