import { CloseIcon } from '@/components/icons/close-icon'
import { Button } from '@/components/ui/button'
import { AnalyticsActiveFilters } from './analytics-active-filters'

export default function AnalyticsActiveFiltersPreview() {
  return (
    <AnalyticsActiveFilters aria-label="Filters">
      <Button size="sm" aria-label="Remove filter Country: Germany">
        Country: Germany
        <CloseIcon />
      </Button>
      <Button size="sm" aria-label="Remove filter Browser: Firefox">
        Browser: Firefox
        <CloseIcon />
      </Button>
      <Button size="sm" variant="ghost">
        Clear all
      </Button>
    </AnalyticsActiveFilters>
  )
}
