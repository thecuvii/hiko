import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function UntagIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M5.6 4.75h8.65a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2H5.6L1.75 9z" />,
  shape: (
    <>
      <path d="M5.6 4.75h8.65a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2H5.6L1.75 9z" />
      <circle cx="6.25" cy="9" r="1" />
    </>
  ),
  cut: <path d="M2.75 2.75l12.5 12.5" strokeWidth={4.5} />,
  mark: <path d="M2.75 2.75l12.5 12.5" />,
}
