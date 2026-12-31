// A round step for three or four gridlines up to the top value. Counts are whole, so steps are too.
export function niceStep(top: number) {
  const raw = Math.max(1, top) / 3
  if (raw <= 1) return 1
  const power = 10 ** Math.floor(Math.log10(raw))
  const unit = raw / power
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 && power >= 10 ? 2.5 : unit <= 5 ? 5 : 10) * power
}
