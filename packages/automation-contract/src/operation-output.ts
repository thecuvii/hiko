import type { Static } from '@sinclair/typebox'
import type { automationContract, AutomationOperation } from './automation-contract'

export type OperationOutput<Operation extends AutomationOperation> = Static<
  (typeof automationContract)[Operation]['output']
>
