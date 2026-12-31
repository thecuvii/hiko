// Adds the short link's query parameters to the destination; the visitor's values win.
export const forwardQuery = (destination: string, query: URLSearchParams) => {
  if (!query.size) return destination
  const url = new URL(destination)
  for (const key of new Set(query.keys())) {
    url.searchParams.delete(key)
    for (const value of query.getAll(key)) url.searchParams.append(key, value)
  }
  return url.href
}
