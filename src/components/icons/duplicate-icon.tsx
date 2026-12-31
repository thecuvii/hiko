import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function DuplicateIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  shape: <rect x="6.25" y="1.75" width="10" height="10" rx="2" />,
  cut: <rect x="1.75" y="6.25" width="10" height="10" rx="2" fill="black" strokeWidth={4.5} />,
  mark: (
    <>
      <rect x="1.75" y="6.25" width="10" height="10" rx="2" fill="currentColor" fillOpacity={0.3} />
      <path d="M6.75 8.75v5M4.25 11.25h5" />
    </>
  ),
}
