import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function InboxIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const bell = <path d="M4.5 12.5V8a4.5 4.5 0 0 1 9 0v4.5l1.25 1.5H3.25z" />

const outline: IconLayers = {
  tint: bell,
  shape: (
    <>
      {bell}
      <path d="M7.5 16.25h3" />
    </>
  ),
}
