import { Avatar } from '@base-ui/react/avatar'
import type { ComponentProps } from 'react'

// An initial or an icon shown in place of a picture.
export function AvatarFallback(props: ComponentProps<typeof Avatar.Fallback>) {
  return <Avatar.Fallback {...props} />
}
