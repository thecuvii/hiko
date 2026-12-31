import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function EditIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M2.75 15.25l.75-3 8.75-8.75a1.59 1.59 0 0 1 2.25 2.25L5.75 14.5z" />,
  shape: (
    <>
      <path d="M2.75 15.25l.75-3 8.75-8.75a1.59 1.59 0 0 1 2.25 2.25L5.75 14.5z" />
      <path d="M10.5 5.25l2.25 2.25M9.75 15.25h5.5" />
    </>
  ),
}
