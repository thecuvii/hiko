import { useRef, useState } from 'react'
import { ImportIcon } from '@/components/icons/import-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { errorMessage } from '@/components/ui/error-message'
import { formatNumber } from '@/components/ui/format-number'
import { pluralize } from '@/components/ui/pluralize'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { Spinner } from '@/components/ui/spinner'
import { domains } from '@/modules/domains/domains'
import { LinkImportColumn } from '@/modules/links/blocks/link-import-column'
import { LinkImportColumns } from '@/modules/links/blocks/link-import-columns'
import { LinkImportCounts } from '@/modules/links/blocks/link-import-counts'
import { LinkImportDialogContent } from '@/modules/links/blocks/link-import-dialog-content'
import { LinkImportFieldTrigger } from '@/modules/links/blocks/link-import-field-trigger'
import { LinkImportFilePicker } from '@/modules/links/blocks/link-import-file-picker'
import { LinkImportProblem } from '@/modules/links/blocks/link-import-problem'
import { LinkImportProblemActions } from '@/modules/links/blocks/link-import-problem-actions'
import { LinkImportProblemRowNumber } from '@/modules/links/blocks/link-import-problem-row-number'
import { LinkImportProblems } from '@/modules/links/blocks/link-import-problems'
import { LinkImportSection } from '@/modules/links/blocks/link-import-section'
import { links } from '@/modules/links/links'
import { csvColumns } from './csv-columns'
import { detectImportMapping } from './detect-import-mapping'
import type { ImportMapping } from './import-mapping'
import { importPlan } from './import-plan'
import type { ImportFix } from './import-plan'
import { mapImportRows } from './map-import-rows'
import { readLinkFile } from './read-link-file'
import type { ImportSource } from './read-link-file'

const fields = [
  { value: '', label: 'Ignore' },
  ...csvColumns.map((column) => ({ value: column.header, label: column.label })),
]
// Problems listed at once; the counts cover every row.
const shown = 50

// Reads a CSV or JSON file, maps its columns to link fields, checks every row without writing, offers a fix
// per problem row, then imports the rows that will be created.
export function ImportLinksDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const preview = links.useImportPreview()
  const importing = links.useImport()
  const { choices: serving, pick: target } = domains.useLinkTargets()
  const fileInput = useRef<HTMLInputElement>(null)
  const [source, setSource] = useState<ImportSource | null>(null)
  const [readError, setReadError] = useState<string | null>(null)
  const [mapping, setMapping] = useState<ImportMapping>({})
  const [domainId, setDomainId] = useState<string | null>(null)
  const [fixes, setFixes] = useState<Record<number, ImportFix>>({})
  const [skipDuplicates, setSkipDuplicates] = useState(false)
  // Files without a domain column import onto one chosen domain, the default one unless changed.
  const pick = (id: string | null) => target(id) ?? null
  const mapsDomain = (fields: ImportMapping) => Object.values(fields).includes('hostname')
  const blocker = (fields: ImportMapping, id: string | null) =>
    !Object.values(fields).includes('destination')
      ? 'Choose the column that holds each destination.'
      : !mapsDomain(fields) && !pick(id)
        ? 'Choose the column that holds each domain, or connect a domain first.'
        : null
  const rowsFor = (file: ImportSource, fields: ImportMapping, id: string | null) =>
    mapImportRows(file, fields, mapsDomain(fields) ? null : pick(id))
  const fallback = pick(domainId)
  const missing = blocker(mapping, domainId)
  const results = preview.data ?? []
  const plan = importPlan(results, fixes, skipDuplicates)
  const problems = results.flatMap((result) => (result.ok ? [] : [result]))
  const duplicates = results.flatMap((result) => (result.ok && result.duplicate ? [result.row] : []))

  // Checks the rows again whenever the file, the mapping or the domain changes; earlier fixes no longer apply.
  const check = (next: { source: ImportSource; mapping: ImportMapping; domainId: string | null }) => {
    setSource(next.source)
    setMapping(next.mapping)
    setDomainId(next.domainId)
    setFixes({})
    setSkipDuplicates(false)
    if (blocker(next.mapping, next.domainId)) return preview.reset()
    preview.mutate(rowsFor(next.source, next.mapping, next.domainId))
  }
  const reset = () => {
    setSource(null)
    setReadError(null)
    setMapping({})
    setDomainId(null)
    setFixes({})
    setSkipDuplicates(false)
    preview.reset()
  }
  const fix = (row: number, value: ImportFix | null) =>
    setFixes((current) => {
      const { [row]: _previous, ...rest } = current
      return value ? { ...rest, [row]: value } : rest
    })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) reset()
        onOpenChange(next)
      }}
    >
      <LinkImportDialogContent>
        <DialogHeader>
          <DialogTitle>Import links</DialogTitle>
          <DialogDescription>
            {source
              ? `${source.name} · ${pluralize(source.records.length, 'row')}`
              : 'Use a CSV or JSON file, such as a Hiko export. You map its columns and see what happens to each row before anything is created.'}
          </DialogDescription>
        </DialogHeader>
        <input
          ref={fileInput}
          hidden
          aria-label="Choose a CSV or JSON file"
          type="file"
          accept=".csv,text/csv,.json,application/json"
          onChange={async (event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            try {
              const next = await readLinkFile(file)
              if (!next.records.length) throw new Error('This file has no links.')
              setReadError(null)
              check({ source: next, mapping: detectImportMapping(next.columns), domainId })
            } catch (error) {
              setReadError(errorMessage(error))
            }
          }}
        />
        {!source && (
          <LinkImportFilePicker onClick={() => fileInput.current?.click()}>
            <ImportIcon />
            Choose a file
          </LinkImportFilePicker>
        )}
        {readError && (
          <Alert>
            <AlertDescription>{readError}</AlertDescription>
          </Alert>
        )}
        {source && (
          <>
            <LinkImportSection title="Columns">
              <LinkImportColumns>
                {source.columns.map((column) => (
                  <LinkImportColumn key={column} name={column}>
                    <Select
                      items={fields}
                      value={mapping[column] ?? ''}
                      onValueChange={(value) => {
                        const field = fields.find((item) => item.value === value)?.value ?? ''
                        // A field is filled by one column; choosing it here takes it from any other.
                        const next = Object.fromEntries(
                          Object.entries(mapping).filter(
                            ([other, header]) => other !== column && header !== field,
                          ),
                        )
                        check({ source, mapping: field ? { ...next, [column]: field } : next, domainId })
                      }}
                    >
                      <LinkImportFieldTrigger aria-label={`Field for ${column}`}>
                        <SelectValue />
                      </LinkImportFieldTrigger>
                      <SelectContent>
                        {fields.map((field) => (
                          <SelectItem key={field.value} value={field.value}>
                            {field.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </LinkImportColumn>
                ))}
                {!mapsDomain(mapping) && fallback && (
                  <LinkImportColumn name="Domain for all rows" variant="setting">
                    <Select
                      items={serving.map((domain) => ({ value: domain.id, label: domain.address }))}
                      value={fallback.id}
                      onValueChange={(value) => {
                        const domain = serving.find((item) => item.id === value)
                        if (domain) check({ source, mapping, domainId: domain.id })
                      }}
                    >
                      <LinkImportFieldTrigger aria-label="Domain for all rows">
                        <SelectValue />
                      </LinkImportFieldTrigger>
                      <SelectContent>
                        {serving.map((domain) => (
                          <SelectItem key={domain.id} value={domain.id}>
                            {domain.address}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </LinkImportColumn>
                )}
              </LinkImportColumns>
            </LinkImportSection>
            <LinkImportSection
              title="Result preview"
              details={
                !missing && (
                  <LinkImportCounts
                    aria-live="polite"
                    counts={
                      preview.isPending
                        ? []
                        : [
                            { label: 'create', value: formatNumber(plan.create.length) },
                            { label: 'skip', value: formatNumber(plan.skip.length) },
                            { label: 'error', value: formatNumber(plan.error.length) },
                          ]
                    }
                  >
                    {preview.isPending && (
                      <>
                        <Spinner />
                        Checking {pluralize(source.records.length, 'row')}
                      </>
                    )}
                  </LinkImportCounts>
                )
              }
            >
              {missing ? (
                <Alert tone="neutral">
                  <AlertDescription>{missing}</AlertDescription>
                </Alert>
              ) : preview.error ? (
                <Alert>
                  <AlertDescription>{errorMessage(preview.error)}</AlertDescription>
                </Alert>
              ) : (
                (problems.length > 0 || duplicates.length > 0) && (
                  <LinkImportProblems aria-label="Rows that need attention" aria-busy={preview.isPending}>
                    {duplicates.length > 0 && (
                      <LinkImportProblem>
                        <LinkImportProblemRowNumber>
                          {duplicates.length === 1
                            ? `Row ${duplicates[0]}`
                            : pluralize(duplicates.length, 'row')}
                        </LinkImportProblemRowNumber>
                        {duplicates.length === 1
                          ? skipDuplicates
                            ? 'Skipped: its destination is already used in this workspace.'
                            : 'Destination already used in this workspace.'
                          : skipDuplicates
                            ? 'Skipped: their destinations are already used in this workspace.'
                            : `Destinations already used in this workspace, such as row ${duplicates.slice(0, 3).join(', ')}.`}
                        <LinkImportProblemActions>
                          <Button size="sm" onClick={() => setSkipDuplicates(!skipDuplicates)}>
                            {duplicates.length === 1
                              ? skipDuplicates
                                ? 'Import it'
                                : 'Skip row'
                              : skipDuplicates
                                ? 'Import them'
                                : `Skip all ${formatNumber(duplicates.length)}`}
                          </Button>
                        </LinkImportProblemActions>
                      </LinkImportProblem>
                    )}
                    {problems.slice(0, shown).map((problem) => {
                      const chosen = fixes[problem.row]
                      const suggestion = problem.suggestion
                      return (
                        <LinkImportProblem key={problem.row}>
                          <LinkImportProblemRowNumber>Row {problem.row}</LinkImportProblemRowNumber>
                          {chosen === 'skip'
                            ? 'Skipped'
                            : chosen
                              ? `Uses /${chosen.slug} instead`
                              : problem.error}
                          <LinkImportProblemActions>
                            {!chosen && suggestion && (
                              <Button
                                size="sm"
                                aria-label={`Use ${suggestion} for row ${problem.row}`}
                                onClick={(event) => {
                                  // This button leaves; its neighbour becomes Undo, so focus moves there.
                                  const next = event.currentTarget.nextElementSibling
                                  if (next instanceof HTMLElement) next.focus()
                                  fix(problem.row, { slug: suggestion })
                                }}
                              >
                                Use {suggestion}
                              </Button>
                            )}
                            {/* One button that turns into Undo, so focus stays on it. */}
                            <Button
                              size="sm"
                              variant="ghost"
                              aria-label={`${chosen ? 'Undo' : 'Skip'} row ${problem.row}`}
                              onClick={() => fix(problem.row, chosen ? null : 'skip')}
                            >
                              {chosen ? 'Undo' : 'Skip row'}
                            </Button>
                          </LinkImportProblemActions>
                        </LinkImportProblem>
                      )
                    })}
                    {problems.length > shown && (
                      <LinkImportProblem>
                        …and {pluralize(problems.length - shown, 'more row')}, left out unless fixed in the
                        file.
                      </LinkImportProblem>
                    )}
                  </LinkImportProblems>
                )
              )}
            </LinkImportSection>
          </>
        )}
        <DialogFooter>
          {source ? (
            <Button onClick={reset}>Back</Button>
          ) : (
            <DialogClose render={<Button />}>Cancel</DialogClose>
          )}
          <Button
            variant="primary"
            disabled={!source || !!missing || preview.isPending || !plan.create.length}
            aria-busy={importing.isPending}
            onClick={async () => {
              if (!source || importing.isPending) return
              const rows = rowsFor(source, mapping, domainId)
              try {
                await importing.mutateAsync(
                  plan.create.map(({ row, slug }) => ({
                    row,
                    data: slug ? { ...rows[row - 1], slug } : rows[row - 1],
                  })),
                )
                onOpenChange(false)
              } catch {
                // The toast names the rows that no longer pass; check the file again for fresh fixes.
                check({ source, mapping, domainId })
              }
            }}
          >
            {importing.isPending && <Spinner />}
            {plan.create.length ? `Import ${pluralize(plan.create.length, 'link')}` : 'Import'}
          </Button>
        </DialogFooter>
      </LinkImportDialogContent>
    </Dialog>
  )
}
