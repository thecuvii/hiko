import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function LinksIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return <Icon {...props} filled={filled} layers={filled ? solid : outline} />
}

const outline: IconLayers = {
  tint: (
    <g transform="rotate(-45 9 9)">
      <path d="M6.5 5.75h-2a3.25 3.25 0 0 0 0 6.5h2zM11.5 5.75h2a3.25 3.25 0 0 1 0 6.5h-2z" />
    </g>
  ),
  shape: (
    <g transform="rotate(-45 9 9)">
      <path d="M6.5 5.75h-2a3.25 3.25 0 0 0 0 6.5h2M11.5 5.75h2a3.25 3.25 0 0 1 0 6.5h-2M5.75 9h6.5" />
    </g>
  ),
}

const solid: IconLayers = {
  shape: (
    <g transform="rotate(-45 9 9)">
      <path d="M6.5 5.75h-2a3.25 3.25 0 0 0 0 6.5h2v-1.5h-2a1.75 1.75 0 0 1 0-3.5h2zM11.5 5.75h2a3.25 3.25 0 0 1 0 6.5h-2v-1.5h2a1.75 1.75 0 0 0 0-3.5h-2z" />
      <path d="M5.75 9h6.5" fill="none" />
    </g>
  ),
}
