// Quotes every cell and neutralizes leading characters spreadsheets would run as formulas.
const csvCell = (value: unknown) =>
  `"${String(value)
    .replace(/^[=+@-]/, "'$&")
    .replaceAll('"', '""')}"`

export const toCsv = (rows: ReadonlyArray<ReadonlyArray<unknown>>) =>
  rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
