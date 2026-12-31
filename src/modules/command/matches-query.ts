// Every word of the query appears somewhere in the text, in any order and case.
export const matchesQuery = (text: string, query: string) => {
  const haystack = text.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
}
