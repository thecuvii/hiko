import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function CsvIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M10.25 1.75h-5a2 2 0 0 0-2 2v10.5a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2V6.25z" />,
  shape: (
    <>
      <path d="M10.25 1.75h-5a2 2 0 0 0-2 2v10.5a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2V6.25z" />
      <path d="M10.25 1.75v2.5a2 2 0 0 0 2 2h2.5" />
      <rect x="5.75" y="8.75" width="6.5" height="4.5" rx="1" />
      <path d="M5.75 11h6.5M9 8.75v4.5" />
    </>
  ),
}
