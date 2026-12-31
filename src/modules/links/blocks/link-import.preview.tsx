import { ImportIcon } from '@/components/icons/import-icon'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { DialogTrigger } from '@/components/ui/dialog-trigger'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { LinkImportColumn } from './link-import-column'
import { LinkImportColumns } from './link-import-columns'
import { LinkImportCounts } from './link-import-counts'
import { LinkImportDialogContent } from './link-import-dialog-content'
import { LinkImportFieldTrigger } from './link-import-field-trigger'
import { LinkImportFilePicker } from './link-import-file-picker'
import { LinkImportProblem } from './link-import-problem'
import { LinkImportProblemActions } from './link-import-problem-actions'
import { LinkImportProblemRowNumber } from './link-import-problem-row-number'
import { LinkImportProblems } from './link-import-problems'
import { LinkImportSection } from './link-import-section'

const fields = [
  { value: '', label: 'Ignore' },
  { value: 'destination', label: 'Destination' },
  { value: 'slug', label: 'Short code' },
  { value: 'tags', label: 'Tags' },
  { value: 'hostname', label: 'Domain' },
]
const columns = [
  { name: 'url', field: 'destination' },
  { name: 'slug', field: 'slug' },
  { name: 'tags', field: 'tags' },
  { name: 'campaign', field: '' },
]

// The import dialog after a file was checked, opened from the Links toolbar's Import button; the empty
// state with the file picker comes first.
export default function LinkImportPreview() {
  return (
    <>
      <LinkImportFilePicker>
        <ImportIcon />
        Choose a file
      </LinkImportFilePicker>
      <Dialog>
        <DialogTrigger render={<Button variant="ghost" />}>
          <ImportIcon />
          Import
        </DialogTrigger>
        <LinkImportDialogContent>
          <DialogHeader>
            <DialogTitle>Import links</DialogTitle>
            <DialogDescription>links.csv · 412 rows</DialogDescription>
          </DialogHeader>
          <LinkImportSection title="Columns">
            <LinkImportColumns>
              {columns.map((column) => (
                <LinkImportColumn key={column.name} name={column.name}>
                  <Select items={fields} defaultValue={column.field}>
                    <LinkImportFieldTrigger aria-label={`Field for ${column.name}`}>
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
            </LinkImportColumns>
          </LinkImportSection>
          <LinkImportSection
            title="Result preview"
            details={
              <LinkImportCounts
                counts={[
                  { label: 'create', value: '380' },
                  { label: 'skip', value: '28' },
                  { label: 'error', value: '4' },
                ]}
              />
            }
          >
            <LinkImportProblems aria-label="Rows that need attention">
              <LinkImportProblem>
                <LinkImportProblemRowNumber>28 rows</LinkImportProblemRowNumber>
                Skipped: their destinations are already used in this workspace.
                <LinkImportProblemActions>
                  <Button size="sm">Import them</Button>
                </LinkImportProblemActions>
              </LinkImportProblem>
              <LinkImportProblem>
                <LinkImportProblemRowNumber>Row 17</LinkImportProblemRowNumber>
                /pricing is already used on go.example.com.
                <LinkImportProblemActions>
                  <Button size="sm">Use pricing-2</Button>
                  <Button size="sm" variant="ghost">
                    Skip row
                  </Button>
                </LinkImportProblemActions>
              </LinkImportProblem>
              <LinkImportProblem>
                <LinkImportProblemRowNumber>Row 102</LinkImportProblemRowNumber>
                Enter an http:// or https:// destination URL without credentials.
                <LinkImportProblemActions>
                  <Button size="sm" variant="ghost">
                    Skip row
                  </Button>
                </LinkImportProblemActions>
              </LinkImportProblem>
            </LinkImportProblems>
          </LinkImportSection>
          <DialogFooter>
            <DialogClose render={<Button />}>Back</DialogClose>
            <DialogClose render={<Button variant="primary" />}>Import 380 links</DialogClose>
          </DialogFooter>
        </LinkImportDialogContent>
      </Dialog>
    </>
  )
}
