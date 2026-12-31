import type { UtmField } from '@/modules/utm-templates/utm-fields'

export type BulkUtmEdit = { mode: 'keep' | 'set' | 'clear'; value: string }
export type BulkDestinationDraft = {
  mode: 'keep' | 'set' | 'replace-host'
  destination: string
  fromHost: string
  toHost: string
  utm: Record<UtmField, BulkUtmEdit>
}

export const emptyBulkDestinationDraft: BulkDestinationDraft = {
  mode: 'keep',
  destination: '',
  fromHost: '',
  toHost: '',
  utm: {
    source: { mode: 'keep', value: '' },
    medium: { mode: 'keep', value: '' },
    campaign: { mode: 'keep', value: '' },
    content: { mode: 'keep', value: '' },
    term: { mode: 'keep', value: '' },
  },
}
