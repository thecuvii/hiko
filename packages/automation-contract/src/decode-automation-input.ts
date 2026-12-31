import { Value } from '@sinclair/typebox/value'
import { automationContract } from './automation-contract'
import type { AutomationOperation } from './automation-contract'
import type { OperationInput } from './operation-input'

export function decodeAutomationInput<Operation extends AutomationOperation>(
  operation: Operation,
  input: unknown,
): OperationInput<Operation> {
  if (!Value.Check(automationContract[operation].input, input)) throw new Error('Invalid automation input.')
  return input as OperationInput<Operation>
}
