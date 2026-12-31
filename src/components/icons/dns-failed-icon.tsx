import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DnsFailedIcon(props: IconProps) {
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
  cut: <circle cx="13.75" cy="13.75" r="2.25" fill="black" strokeWidth={4.5} />,
  mark: <path d="M12.25 12.25l3 3m0-3l-3 3" />,
}
