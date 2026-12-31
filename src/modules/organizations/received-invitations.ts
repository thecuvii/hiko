import { useAnswerError } from './use-answer-error'
import { useDeclineInvitation } from './use-decline-invitation'
import { useReceivedInvitation } from './use-received-invitation'
import { useReceivedInvitations } from './use-received-invitations'

// The only way components read or answer invitations sent to the signed-in person.
export const receivedInvitations = {
  useAll: useReceivedInvitations,
  useOne: useReceivedInvitation,
  useDecline: useDeclineInvitation,
  useAnswerError,
}
