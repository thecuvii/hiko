import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function SearchIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <circle cx="7.75" cy="7.75" r="5.5" />,
  shape: (
    <>
      <circle cx="7.75" cy="7.75" r="5.5" />
      <path d="M12.25 12.25l3.5 3.5M5 7.75a2.75 2.75 0 0 1 2.75-2.75" />
    </>
  ),
}
