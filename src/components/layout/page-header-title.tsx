import type { ComponentProps } from 'react'
import { Heading } from '@/components/ui/heading'

export function PageHeaderTitle(props: ComponentProps<'h2'>) {
  return <Heading level={2} {...props} />
}
