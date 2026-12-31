// A whole percentage of the total. Shares that would round to 0% or 100% without being so read "<1%" and ">99%".
export const formatShare = (value: number, total: number) => {
  if (total <= 0 || value <= 0) return '0%'
  if (value >= total) return '100%'
  const share = (value / total) * 100
  return share < 1 ? '<1%' : share > 99 ? '>99%' : `${Math.round(share)}%`
}
