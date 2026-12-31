import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function LiveIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return <Icon {...props} filled={filled} layers={filled ? solid : outline} />
}

const outline: IconLayers = {
  tint: <circle cx="9" cy="9" r="6.75" />,
  shape: <path d="M2.25 9h3.5l1.5-3.75 3.5 7.5L12.25 9h3.5" />,
}
const solid: IconLayers = {
  tint: <circle cx="9" cy="9" r="6.75" />,
  shape: <path d="M2.25 9h3.5l1.5-3.75 3.5 7.5L12.25 9h3.5" strokeWidth="2" />,
}
