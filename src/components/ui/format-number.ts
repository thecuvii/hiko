const whole = new Intl.NumberFormat('en-US')
const compact = new Intl.NumberFormat('en-US', { notation: 'compact' })

// Grouped digits by default; compact ("1.2K") where space is tight.
export const formatNumber = (value: number, style: 'whole' | 'compact' = 'whole') =>
  (style === 'compact' ? compact : whole).format(value)
