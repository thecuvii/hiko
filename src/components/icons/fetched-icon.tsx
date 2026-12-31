import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function FetchedIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M9 1.75a7.25 7.25 0 0 0 0 14.5a3.25 7.25 0 0 1 0-14.5z" />,
  shape: (
    <>
      <circle cx="9" cy="9" r="7.25" />
      <ellipse cx="9" cy="9" rx="3.25" ry="7.25" />
      <path d="M1.75 9h14.5" />
    </>
  ),
  cut: <path d="M13.75 10.25v5.5M11.5 13.5l2.25 2.25 2.25-2.25" strokeWidth={4.5} />,
  mark: <path d="M13.75 10.25v5.5M11.5 13.5l2.25 2.25 2.25-2.25" />,
}
