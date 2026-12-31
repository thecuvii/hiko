import { useCreateInviteLink } from './use-create-invite-link'
import { useInviteLink } from './use-invite-link'
import { useInviteLinks } from './use-invite-links'
import { useRevokeInviteLink } from './use-revoke-invite-link'

// The only way components read or change invite links.
export const inviteLinks = {
  useAll: useInviteLinks,
  useOne: useInviteLink,
  useCreate: useCreateInviteLink,
  useRevoke: useRevokeInviteLink,
}
