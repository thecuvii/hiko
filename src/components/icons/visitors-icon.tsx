import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function VisitorsIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: (
    <>
      <circle cx="6.75" cy="5.75" r="2.75" />
      <path d="M1.75 15.75c0-2.75 2-4.25 5-4.25s5 1.5 5 4.25z" />
    </>
  ),
  shape: (
    <>
      <circle cx="6.75" cy="5.75" r="2.75" />
      <path d="M1.75 15.75c0-2.75 2-4.25 5-4.25s5 1.5 5 4.25z" />
      <path d="M11.75 2.75a2.75 2.75 0 0 1 0 5.5M14.25 10.75c1.25.75 2 2.25 2 4" />
    </>
  ),
}
