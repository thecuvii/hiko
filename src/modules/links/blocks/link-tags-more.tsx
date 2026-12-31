import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'

// The count of tags left out of LinkTags; name them in its title.
export function LinkTagsMore({ children, ...props }: ComponentProps<'span'>) {
  return (
    <span {...props}>
      <Badge>{children}</Badge>
    </span>
  )
}
