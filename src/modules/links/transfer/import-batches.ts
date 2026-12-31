const maxRows = 100
// Each password hash costs a fraction of a second of Worker CPU, so written protected rows travel in smaller groups.
const maxProtectedRows = 10
const hasPassword = (row: unknown) =>
  typeof row === 'object' &&
  row !== null &&
  'password' in row &&
  typeof row.password === 'string' &&
  row.password !== ''

// Splits rows, in order, into the batches one import request accepts. Dry runs never hash passwords.
export const importBatches = <Row>(rows: readonly Row[], dryRun: boolean) => {
  const batches: Row[][] = []
  let protectedRows = 0
  for (const row of rows) {
    const batch = batches.at(-1)
    const weight = !dryRun && hasPassword(row) ? 1 : 0
    if (batch && batch.length < maxRows && protectedRows + weight <= maxProtectedRows) {
      batch.push(row)
      protectedRows += weight
    } else {
      batches.push([row])
      protectedRows = weight
    }
  }
  return batches
}
