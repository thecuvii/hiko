import { useCancelInvitation } from './use-cancel-invitation'
import { useInvitation } from './use-invitation'
import { useInvitations } from './use-invitations'
import { useResendInvitation } from './use-resend-invitation'
import { useSendInvitation } from './use-send-invitation'

// The only way components read or change email invitations.
export const invitations = {
  useAll: useInvitations,
  useOne: useInvitation,
  useSend: useSendInvitation,
  useResend: useResendInvitation,
  useCancel: useCancelInvitation,
}
