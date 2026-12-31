import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function ResumeIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <path d="M5.25 4.6q0-1.6 1.4-.8l7.6 4.4q1.4.8 0 1.6l-7.6 4.4q-1.4.8-1.4-.8z" />,
  shape: <path d="M5.25 4.6q0-1.6 1.4-.8l7.6 4.4q1.4.8 0 1.6l-7.6 4.4q-1.4.8-1.4-.8z" />,
}
