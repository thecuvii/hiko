// A different calendar must load its own buckets; only filter changes within one zone retain old data.
export function keepTimeZoneData(timeZone: string, keyIndex: number) {
  return <T>(previous: T | undefined, query: { queryKey: readonly unknown[] } | undefined) => {
    const part = query?.queryKey[keyIndex]
    const previousZone =
      typeof part === 'string' ? part : part && typeof part === 'object' && 'tz' in part ? part.tz : undefined
    return previousZone === timeZone ? previous : undefined
  }
}
