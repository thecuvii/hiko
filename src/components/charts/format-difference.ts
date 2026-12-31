import { formatNumber } from '@/components/ui/format-number'

// A signed whole number with a true minus sign: "+239", "−12", "0".
export const formatDifference = (value: number) =>
  value > 0 ? `+${formatNumber(value)}` : value < 0 ? `−${formatNumber(-value)}` : '0'
