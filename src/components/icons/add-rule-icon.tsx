import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function AddRuleIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: (
    <path d="M1.75 9h3.5c2.5 0 3-4.25 5.5-4.25h4.75M5.25 9c2.5 0 3 4.25 5.5 4.25h.25M13.25 2.75l2 2-2 2" />
  ),
  cut: <path d="M14.25 10.75v5M11.75 13.25h5" strokeWidth={4.5} />,
  mark: <path d="M14.25 10.75v5M11.75 13.25h5" />,
}
