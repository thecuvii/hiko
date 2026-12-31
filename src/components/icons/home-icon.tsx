import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function HomeIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return <Icon {...props} filled={filled} layers={filled ? solid : outline} />
}

const house = (
  <path d="M2.75 8.25l5.59-4.89a1 1 0 0 1 1.32 0l5.59 4.89v6.25a1.5 1.5 0 0 1-1.5 1.5H11v-3.25a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5V16H4.25a1.5 1.5 0 0 1-1.5-1.5z" />
)

const outline: IconLayers = { tint: house, shape: house }

const solid: IconLayers = { shape: house }
