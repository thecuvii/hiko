import { useApiKey } from './use-api-key'
import { useApiKeys } from './use-api-keys'
import { useCreateApiKey } from './use-create-api-key'
import { useRevokeApiKey } from './use-revoke-api-key'
import { useRollApiKey } from './use-roll-api-key'

// The only way components read or change API keys.
export const apiKeys = {
  useAll: useApiKeys,
  useOne: useApiKey,
  useCreate: useCreateApiKey,
  useRoll: useRollApiKey,
  useRevoke: useRevokeApiKey,
}
