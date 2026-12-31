import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function SuccessIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return <Icon {...props} filled={filled} layers={filled ? solid : outline} />
}

const outline: IconLayers = {
  tint: <circle cx="9" cy="9" r="7.25" />,
  shape: (
    <>
      <circle cx="9" cy="9" r="7.25" />
      <path d="M5.75 9.25L8 11.5l4.25-4.5" />
    </>
  ),
}

const solid: IconLayers = {
  shape: <circle cx="9" cy="9" r="7.25" />,
  cut: <path d="M5.75 9.25L8 11.5l4.25-4.5" />,
}
