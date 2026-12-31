import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'

// Reserved for AI suggestions only.
export function AiSparkIcon(props: IconProps) {
  return <Icon {...props} layers={outline} />
}

const outline: IconLayers = {
  tint: (
    <path d="M8.25 2.25c.4 3.2 1.6 4.6 5 5.25-3.4.65-4.6 2.05-5 5.25-.4-3.2-1.6-4.6-5-5.25 3.4-.65 4.6-2.05 5-5.25z" />
  ),
  shape: (
    <>
      <path d="M8.25 2.25c.4 3.2 1.6 4.6 5 5.25-3.4.65-4.6 2.05-5 5.25-.4-3.2-1.6-4.6-5-5.25 3.4-.65 4.6-2.05 5-5.25z" />
      <path d="M14 11.25c.2 1.45.75 2.05 2.25 2.5-1.5.45-2.05 1.05-2.25 2.5-.2-1.45-.75-2.05-2.25-2.5 1.5-.45 2.05-1.05 2.25-2.5z" />
    </>
  ),
}
