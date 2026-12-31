import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function WarningIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M8.03 4Q9 2.25 9.97 4l5.31 9.5q.97 1.75-1.03 1.75H3.75q-2 0-1.03-1.75z" />,
  shape: (
    <>
      <path d="M8.03 4Q9 2.25 9.97 4l5.31 9.5q.97 1.75-1.03 1.75H3.75q-2 0-1.03-1.75z" />
      <path d="M9 7.25v3" />
      <circle cx="9" cy="12.75" r="1" fill="currentColor" stroke="none" />
    </>
  ),
}
