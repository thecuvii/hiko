import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

export function CertificateIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: <circle cx="9" cy="7.25" r="4.75" />,
  shape: (
    <>
      <circle cx="9" cy="7.25" r="4.75" />
      <path d="M6.25 11.25l-1 5 3.75-1.75 3.75 1.75-1-5" />
    </>
  ),
}
