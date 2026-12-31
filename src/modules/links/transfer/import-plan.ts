// A fix chosen in the import preview: another short code for a row, or leaving the row out.
export type ImportFix = { slug: string } | 'skip'

// What an import does with each checked row once the chosen fixes apply. Rows still in error are left out.
export const importPlan = (
  results: ReadonlyArray<{ row: number; ok: true; duplicate: boolean } | { row: number; ok: false }>,
  fixes: Readonly<Record<number, ImportFix>>,
  skipDuplicates: boolean,
) => {
  const create: Array<{ row: number; slug?: string }> = []
  const skip: number[] = []
  const error: number[] = []
  for (const result of results) {
    const fix = fixes[result.row]
    if (fix === 'skip' || (result.ok && result.duplicate && skipDuplicates)) skip.push(result.row)
    else if (result.ok) create.push({ row: result.row })
    else if (fix) create.push({ row: result.row, slug: fix.slug })
    else error.push(result.row)
  }
  return { create, skip, error }
}
