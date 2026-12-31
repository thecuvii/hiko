// Splits RFC 4180 CSV text into rows of cells, undoing the spreadsheet formula guard on export.
export const parseCsv = (text: string) => {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        cell += '"'
        index++
      } else if (character === '"') quoted = false
      else cell += character
    } else if (character === '"') quoted = true
    else if (character === ',') {
      row.push(cell)
      cell = ''
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && text[index + 1] === '\n') index++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += character
  }
  if (cell || row.length) rows.push([...row, cell])
  return rows
    .filter((cells) => cells.some((value) => value.trim()))
    .map((cells) => cells.map((value) => value.replace(/^'(?=[=+@-])/, '')))
}
