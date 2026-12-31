import type { ReactNode } from 'react'
import { CountryIcon } from '@/components/icons/country-icon'
import { CardActions } from '@/components/ui/card-actions'
import { CardHeader } from '@/components/ui/card-header'
import { CardTitle } from '@/components/ui/card-title'

// Where's title in a card of the page, with what goes on its line at the end, such as the span's clicks and
// the span.
export function AnalyticsGeographyHeader({ children }: { children: ReactNode }) {
  return (
    <CardHeader>
      <CardTitle icon={<CountryIcon />}>Where</CardTitle>
      <CardActions>{children}</CardActions>
    </CardHeader>
  )
}
