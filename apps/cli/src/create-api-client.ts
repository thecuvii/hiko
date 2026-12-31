import { automationContract, type AutomationOperation } from '@hiko/automation-contract/automation-contract'
import { Value } from '@sinclair/typebox/value'
import type { Credentials } from './cli-types'
import { readBoundedResponse } from './read-bounded-response'

export function createApiClient(credentials: Credentials, fetcher: typeof fetch = fetch) {
  return async (operation: AutomationOperation, input: unknown): Promise<unknown> => {
    if (!Value.Check(automationContract[operation].input, input))
      throw new Error(`Invalid input for ${operation}. Check the command options and JSON body.`)
    const body = JSON.stringify(input)
    if (Buffer.byteLength(body) > 65_536) throw new Error('Request exceeds the 64 KiB limit.')
    const url = new URL(
      `/api/organizations/${encodeURIComponent(credentials.organizationId)}/automation/${operation}`,
      credentials.origin,
    )
    let response: Response
    try {
      response = await fetcher(url, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          authorization: `Bearer ${credentials.token}`,
        },
        body,
        redirect: 'error',
        credentials: 'omit',
        signal: AbortSignal.timeout(30_000),
      })
    } catch {
      throw new Error(
        'Could not reach the Hiko management server. Check the URL and network; redirects are refused.',
      )
    }
    const data = await readBoundedResponse(response, 4_194_304)
    if (!response.ok) {
      let code = 'request_failed'
      let message = 'Hiko could not complete the request.'
      if (
        data &&
        typeof data === 'object' &&
        'error' in data &&
        data.error &&
        typeof data.error === 'object'
      ) {
        const error = data.error as Record<string, unknown>
        if (typeof error.code === 'string' && /^[A-Za-z0-9_]{1,64}$/.test(error.code)) code = error.code
        if (typeof error.message === 'string' && error.message.length <= 500)
          message = error.message.replaceAll(credentials.token, '[redacted]')
      }
      throw new Error(
        `${code} (HTTP ${response.status}): ${message}${response.status === 409 ? ' Read the latest link and retry with its version.' : ''}`,
      )
    }
    if (!Value.Check(automationContract[operation].output, data))
      throw new Error('Hiko returned an unexpected response. Check the server and CLI versions.')
    return data
  }
}
