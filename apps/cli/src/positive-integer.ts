export function positiveInteger(value: string | undefined, label: string): number | undefined {
  if (value === undefined) return undefined
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1)
    throw new Error(`${label} requires a positive integer.`)
  return Number(value)
}
