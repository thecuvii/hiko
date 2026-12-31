import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DomainsIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return <Icon {...props} filled={filled} layers={filled ? solid : outline} />
}

const outline: IconLayers = {
  tint: <circle cx="8" cy="8" r="6.25" />,
  shape: (
    <>
      <circle cx="8" cy="8" r="6.25" />
      <ellipse cx="8" cy="8" rx="2.75" ry="6.25" />
      <path d="M1.75 8h12.5" />
    </>
  ),
  cut: <rect x="8" y="10.25" width="8" height="5.5" rx="1.5" fill="black" strokeWidth={3} />,
  mark: (
    <>
      <rect x="8" y="10.25" width="8" height="5.5" rx="1.5" fill="currentColor" fillOpacity={0.3} />
      <path d="M10.5 13h3" />
    </>
  ),
}

const solid: IconLayers = {
  shape: <circle cx="8" cy="8" r="6.25" />,
  cut: (
    <>
      <ellipse cx="8" cy="8" rx="2.75" ry="5.25" />
      <path d="M2.75 8h10.5" />
      <rect x="8" y="10.25" width="8" height="5.5" rx="1.5" fill="black" strokeWidth={3} />
    </>
  ),
  mark: (
    <>
      <rect x="8" y="10.25" width="8" height="5.5" rx="1.5" fill="currentColor" fillOpacity={0.3} />
      <path d="M10.5 13h3" />
    </>
  ),
}
