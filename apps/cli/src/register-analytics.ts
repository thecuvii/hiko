import type { CAC } from 'cac'
import { callOperation } from './call-operation'
import type { CliOptions, CliRuntime } from './cli-types'
import { definedInput } from './defined-input'
import { printResult } from './print-result'

type AnalyticsOptions = CliOptions & {
  range?: string
  tz?: string
  from?: string
  to?: string
  domain?: string
  link?: string
  referrer?: string
  country?: string
  device?: string
  browser?: string
  os?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmTerm?: string
  utmContent?: string
  bots?: boolean
}

export function registerAnalytics(cli: CAC, runtime: CliRuntime): void {
  cli
    .command('analytics', 'Read a click analytics report')
    .option('--range <range>', '24h, 3d, 7d, 30d, 90d or custom; default 7d')
    .option('--tz <timezone>', 'IANA timezone, default UTC')
    .option('--from <day>', 'Custom range first day, YYYY-MM-DD')
    .option('--to <day>', 'Custom range last day, YYYY-MM-DD')
    .option('--domain <id>', 'Filter by domain ID')
    .option('--link <id>', 'Filter by link ID')
    .option('--referrer <referrer>', 'Filter by referrer')
    .option('--country <country>', 'Filter by country')
    .option('--device <device>', 'Filter by device')
    .option('--browser <browser>', 'Filter by browser')
    .option('--os <os>', 'Filter by operating system')
    .option('--utm-source <value>', 'Filter by UTM source')
    .option('--utm-medium <value>', 'Filter by UTM medium')
    .option('--utm-campaign <value>', 'Filter by UTM campaign')
    .option('--utm-term <value>', 'Filter by UTM term')
    .option('--utm-content <value>', 'Filter by UTM content')
    .option('--bots', 'Include bot clicks')
    .action(async (options: AnalyticsOptions) => {
      const input = definedInput({
        range: options.range,
        tz: options.tz,
        from: options.from,
        to: options.to,
        domainId: options.domain,
        linkId: options.link,
        referrer: options.referrer,
        country: options.country,
        device: options.device,
        browser: options.browser,
        os: options.os,
        utmSource: options.utmSource,
        utmMedium: options.utmMedium,
        utmCampaign: options.utmCampaign,
        utmTerm: options.utmTerm,
        utmContent: options.utmContent,
        bots: options.bots,
      })
      printResult(runtime, options, await callOperation(runtime, options, 'get_analytics', input))
    })
}
