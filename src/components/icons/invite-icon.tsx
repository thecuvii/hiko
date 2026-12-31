import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function InviteIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: (
    <>
      <circle cx="7.25" cy="5.25" r="2.75" />
      <path d="M1.75 15.75c0-2.75 2.25-4.5 5.5-4.5s5.5 1.75 5.5 4.5z" />
    </>
  ),
  shape: (
    <>
      <circle cx="7.25" cy="5.25" r="2.75" />
      <path d="M1.75 15.75c0-2.75 2.25-4.5 5.5-4.5s5.5 1.75 5.5 4.5z" />
    </>
  ),
  cut: <path d="M13.75 10.75v5M11.25 13.25h5" strokeWidth={4.5} />,
  mark: <path d="M13.75 10.75v5M11.25 13.25h5" />,
}
