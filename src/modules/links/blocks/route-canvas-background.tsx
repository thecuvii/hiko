import { Background, BackgroundVariant } from '@xyflow/react'
import { background, border } from '@/styles/tokens.stylex'

export function RouteCanvasBackground() {
  return (
    <Background
      variant={BackgroundVariant.Dots}
      gap={24}
      size={1}
      color={border.subtle}
      bgColor={background.canvas}
    />
  )
}
