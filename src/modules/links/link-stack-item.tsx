import { useContext } from 'react'
import type { ComponentProps } from 'react'
import { LinkStackSheet } from './blocks/link-stack-sheet'
import { linkStackLiftContext } from './link-stack-lift-context'

// A LinkStackSheet inside LinkStackLifting, lifted while its peek is pointed at.
export function LinkStackItem({
  id,
  ...props
}: Omit<ComponentProps<typeof LinkStackSheet>, 'lifted'> & { id: string }) {
  return <LinkStackSheet {...props} lifted={useContext(linkStackLiftContext) === id} />
}
