import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function UtmTemplateIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />,
  shape: (
    <>
      <rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2" />
      <path d="M4.75 6.25h1.5M8.75 6.25h4.5M4.75 9h1.5M8.75 9h3M4.75 11.75h1.5M8.75 11.75h4.5" />
    </>
  ),
}
