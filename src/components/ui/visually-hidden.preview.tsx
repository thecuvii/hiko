import { MoreIcon } from '@/components/icons/more-icon'
import { Button } from './button'
import { VisuallyHidden } from './visually-hidden'

export default function VisuallyHiddenPreview() {
  return (
    <Button size="icon">
      <MoreIcon />
      <VisuallyHidden>More actions</VisuallyHidden>
    </Button>
  )
}
