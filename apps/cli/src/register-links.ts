import type { CAC } from 'cac'
import type { AutomationOperation } from '@hiko/automation-contract/automation-contract'
import { assertCommandOptions } from './assert-command-options'
import { callOperation } from './call-operation'
import type { CliOptions, CliRuntime } from './cli-types'
import { definedInput } from './defined-input'
import { positiveInteger } from './positive-integer'
import { printResult } from './print-result'
import { readJsonInput } from './read-json-input'

type LinkOptions = CliOptions & {
  search?: string
  domain?: string
  creator?: string
  status?: string
  page?: string
  pageSize?: string
  tags?: string | string[]
  sort?: string
  tz?: string
  file?: string
  stdin?: boolean
  version?: string
}

export function registerLinks(cli: CAC, runtime: CliRuntime): void {
  cli
    .command('links <action> [id]', 'List, get, create, update or delete links')
    .option('--search <text>', 'Filter list by search text')
    .option('--domain <id>', 'Filter list by domain ID')
    .option('--creator <id>', 'Filter list by creator ID')
    .option('--status <status>', 'List status: all, active, expired or archived')
    .option('--page <number>', 'List page, starting at 1')
    .option('--page-size <number>', 'List size: 25, 50 or 100')
    .option('--tags <tag>', 'Filter list by a tag; repeat for multiple tags')
    .option('--sort <order>', 'List sort: newest, name, clicks or change')
    .option('--tz <timezone>', 'IANA timezone for list, default UTC')
    .option('--file <path>', 'Read create/update LinkInput JSON from a file')
    .option('--stdin', 'Read create/update LinkInput JSON from standard input')
    .option('--version <number>', 'Required current link version for update')
    .action(async (action: string, id: string | undefined, options: LinkOptions) => {
      let operation: AutomationOperation
      let input: Record<string, unknown>
      if (action === 'list') {
        if (id !== undefined) throw new Error('links list does not accept an ID.')
        assertCommandOptions(options, [
          'search',
          'domain',
          'creator',
          'status',
          'page',
          'pageSize',
          'tags',
          'sort',
          'tz',
        ])
        operation = 'list_links'
        input = definedInput({
          search: options.search,
          domainId: options.domain,
          creator: options.creator,
          status: options.status,
          page: positiveInteger(options.page, '--page'),
          pageSize: positiveInteger(options.pageSize, '--page-size'),
          tags:
            options.tags === undefined
              ? undefined
              : Array.isArray(options.tags)
                ? options.tags
                : [options.tags],
          sort: options.sort,
          tz: options.tz,
        })
      } else if (action === 'get' || action === 'delete') {
        if (id === undefined) throw new Error(`links ${action} requires an ID.`)
        assertCommandOptions(options, [])
        operation = action === 'get' ? 'get_link' : 'delete_link'
        input = { id }
      } else if (action === 'create') {
        if (id !== undefined) throw new Error('links create does not accept an ID.')
        assertCommandOptions(options, ['file', 'stdin'])
        operation = 'create_link'
        input = await readJsonInput(runtime, options)
      } else if (action === 'update') {
        if (id === undefined) throw new Error('links update requires an ID.')
        assertCommandOptions(options, ['file', 'stdin', 'version'])
        const version = positiveInteger(options.version, '--version')
        if (version === undefined) throw new Error('links update requires --version from the latest link.')
        operation = 'update_link'
        input = { id, version, input: await readJsonInput(runtime, options) }
      } else {
        throw new Error('Unknown links action. Use list, get, create, update or delete.')
      }
      printResult(runtime, options, await callOperation(runtime, options, operation, input))
    })
}
