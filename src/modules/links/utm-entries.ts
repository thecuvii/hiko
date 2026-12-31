// The decoded utm_ parameters of a destination in URL order, a repeated name once per occurrence; none when it is
// not a URL.
export const utmEntries = (url: string) => {
  try {
    return [...new URL(url.trim()).searchParams]
      .filter(([name]) => name.startsWith('utm_'))
      .map(([name, value]) => ({ name, value }))
  } catch {
    return []
  }
}
