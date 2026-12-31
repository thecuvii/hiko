import type { Static } from '@sinclair/typebox'
import type { automationContract, AutomationOperation } from './automation-contract'

export type OperationInput<Operation extends AutomationOperation> = Static<
  (typeof automationContract)[Operation]['input']
>
