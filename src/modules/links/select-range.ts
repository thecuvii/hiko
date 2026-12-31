// Toggles one id, or with shift every id between the last toggled one and this one.
export const selectRange = (
  ids: string[],
  selected: string[],
  anchor: string | null,
  id: string,
  checked: boolean,
  shift: boolean,
) => {
  const from = anchor && shift ? ids.indexOf(anchor) : -1
  const to = ids.indexOf(id)
  const range = from === -1 ? [id] : ids.slice(Math.min(from, to), Math.max(from, to) + 1)
  return checked ? [...new Set([...selected, ...range])] : selected.filter((item) => !range.includes(item))
}
