import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function SettingsIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return <Icon {...props} filled={filled} layers={filled ? solid : outline} />
}

const outline: IconLayers = {
  tint: (
    <>
      <circle cx="13.25" cy="5.25" r="2.25" />
      <circle cx="4.75" cy="12.75" r="2.25" />
    </>
  ),
  shape: (
    <>
      <circle cx="13.25" cy="5.25" r="2.25" />
      <circle cx="4.75" cy="12.75" r="2.25" />
      <path d="M1.75 5.25h6.5M9.75 12.75h6.5" />
    </>
  ),
}

const solid: IconLayers = {
  shape: (
    <>
      <circle cx="13.25" cy="5.25" r="2.25" />
      <circle cx="4.75" cy="12.75" r="2.25" />
      <path d="M1.75 5.25h6.5M9.75 12.75h6.5" />
    </>
  ),
}
