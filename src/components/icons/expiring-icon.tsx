import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ExpiringIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: (
    <>
      <g transform="translate(-1.5 0)">
        <path d="M6.25 15.25h5.5c0-1.5-1.75-2.5-2.75-3.25-1 .75-2.75 1.75-2.75 3.25z" />
      </g>
    </>
  ),
  shape: (
    <path
      d="M4.75 1.75h8.5M4.75 16.25h8.5M5.75 1.75v1.5c0 2.5 3.25 3.75 3.25 5.75s-3.25 3.25-3.25 5.75v1.5M12.25 1.75v1.5c0 2.5-3.25 3.75-3.25 5.75s3.25 3.25 3.25 5.75v1.5"
      transform="translate(-1.5 0)"
    />
  ),
  mark: (
    <>
      <path d="M15.25 9.75v3" />
      <circle cx="15.25" cy="15.25" r="1" fill="currentColor" stroke="none" />
    </>
  ),
}
