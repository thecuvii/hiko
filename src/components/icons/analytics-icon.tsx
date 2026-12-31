import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function AnalyticsIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return <Icon {...props} filled={filled} layers={filled ? solid : outline} />
}

const outline: IconLayers = {
  tint: <rect x="6.75" y="1.75" width="5" height="14.5" rx="1.5" />,
  shape: <path d="M4.25 15.25v-5M9.25 15.25v-11M14.25 15.25v-7.5" />,
}

const solid: IconLayers = {
  tint: <rect x="6.75" y="1.75" width="5" height="14.5" rx="1.5" />,
  shape: (
    <>
      <rect x="3.5" y="10" width="1.5" height="5.5" rx=".75" />
      <rect x="8.5" y="4" width="1.5" height="11.5" rx=".75" />
      <rect x="13.5" y="7.5" width="1.5" height="8" rx=".75" />
    </>
  ),
}
