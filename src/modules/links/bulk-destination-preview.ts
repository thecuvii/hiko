import { updateUtmParameter } from '@/modules/utm-templates/update-utm-parameter'
import { utmFields } from '@/modules/utm-templates/utm-fields'
import type { BulkDestinationDraft } from './bulk-destination-draft'
import type { LinkRecord } from './link.schema'
import { validDestination } from './valid-destination'

const hostname = (input: string) => {
  const value = input.trim()
  if (!value || /[\s/:?#@\\*]/.test(value)) return null
  try {
    const url = new URL(`https://${value}`)
    return url.hostname
  } catch {
    return null
  }
}

// Preview uses the same UTM surgery as the individual editor, including encoded keys and repeated values.
export function bulkDestinationPreview(records: readonly LinkRecord[], draft: BulkDestinationDraft) {
  const from = hostname(draft.fromHost)
  const to = hostname(draft.toHost)
  const invalidHost = draft.mode === 'replace-host' && (!from || !to)
  return records.map((record) => {
    let destination = draft.mode === 'set' ? draft.destination.trim() : record.destination
    let error = invalidHost
      ? 'Enter both hostnames without a scheme, port, path or wildcard.'
      : !validDestination(destination)
        ? 'Enter an http:// or https:// destination URL without credentials.'
        : null
    if (!error) {
      const url = new URL(destination)
      if (draft.mode === 'replace-host' && url.hostname === from && to) url.hostname = to
      destination = url.href
      for (const { name } of utmFields) {
        const edit = draft.utm[name]
        if (edit.mode !== 'keep')
          destination = updateUtmParameter(destination, name, edit.mode === 'clear' ? '' : edit.value.trim())
      }
      // Match the server's ordinary URL normalization, without reserializing query parameters.
      destination = new URL(destination).href
      if (destination.length > 4096) error = 'The destination URL exceeds 4096 characters.'
    }
    return { record, destination, error, changed: !error && destination !== record.destination }
  })
}
