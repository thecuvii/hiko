import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function JsonIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M10.25 1.75h-5a2 2 0 0 0-2 2v10.5a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2V6.25z" />,
  shape: (
    <>
      <path d="M10.25 1.75h-5a2 2 0 0 0-2 2v10.5a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2V6.25z" />
      <path d="M10.25 1.75v2.5a2 2 0 0 0 2 2h2.5" />
      <path d="M7.25 8.75c-.75 0-1 .25-1 1v.25c0 .75-.25 1-.75 1 .5 0 .75.25.75 1v.25c0 .75.25 1 1 1M10.75 8.75c.75 0 1 .25 1 1v.25c0 .75.25 1 .75 1-.5 0-.75.25-.75 1v.25c0 .75-.25 1-1 1" />
    </>
  ),
}
