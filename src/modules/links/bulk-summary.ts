import { pluralize } from '@/components/ui/pluralize'

// Reports a bulk change, mentioning failures only when there were some.
export function bulkSummary(verb: string, results: Array<{ ok: boolean; changed?: boolean }>) {
  const done = results.filter((item) => item.ok && item.changed !== false).length
  const unchanged = results.filter((item) => item.ok && item.changed === false).length
  const failed = results.length - done - unchanged
  const noun = (count: number) => pluralize(count, 'link')
  return `${verb} ${noun(done)}.${unchanged ? ` ${noun(unchanged)} unchanged.` : ''}${failed ? ` ${noun(failed)} failed.` : ''}`
}
