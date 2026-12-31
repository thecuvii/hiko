import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function LocationIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M14.75 7.5c0 4-5.75 8.75-5.75 8.75S3.25 11.5 3.25 7.5a5.75 5.75 0 0 1 11.5 0z" />,
  shape: (
    <>
      <path d="M14.75 7.5c0 4-5.75 8.75-5.75 8.75S3.25 11.5 3.25 7.5a5.75 5.75 0 0 1 11.5 0z" />
      <circle cx="9" cy="7.5" r="2" />
    </>
  ),
}
