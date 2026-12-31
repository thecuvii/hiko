import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function AuditIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <path d="M2.25 4.25h11.5M2.25 8.75h6.5M2.25 13.25h4.5" />,
  cut: <circle cx="13" cy="13" r="3.5" fill="black" strokeWidth={4.5} />,
  mark: (
    <>
      <circle cx="13" cy="13" r="3.5" fill="currentColor" fillOpacity={0.3} />
      <path d="M13 11.25V13l1 1" />
    </>
  ),
}
