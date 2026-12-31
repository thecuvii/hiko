import { errorMessage } from '@/components/ui/error-message'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { session } from '@/modules/auth/session'
import type { Invite } from './fetch-invite-preview'
import { InviteAnswer } from './invite-answer'
import { InviteUnavailable } from './invite-unavailable'
import { isRole } from './is-role'
import { organizations } from './organizations'
import { roleDescriptions } from './role-descriptions'
import { roleLabels } from './role-labels'
import { InvitePreviewPending } from '@/modules/organizations/blocks/invite-preview-pending'

// What the visitor is about to join, with the answer controls below.
export function InvitePreview({ invite }: { invite: Invite }) {
  const email = session.useUser()?.email
  const preview = organizations.usePreview(invite)
  if (preview.isPending) return <InvitePreviewPending />
  if (!preview.data) return <InviteUnavailable message={errorMessage(preview.error)} />
  const { organizationName, inviter, role } = preview.data
  return (
    <>
      <Heading level={1}>Join {organizationName}</Heading>
      <Text>
        {inviter ? `${inviter} invited you` : 'You are invited'} to join as{' '}
        {isRole(role) ? `${roleLabels[role]}. ${roleDescriptions[role]}` : `${role}.`}
      </Text>
      <Text size="sm">Signed in as {email}.</Text>
      <InviteAnswer invite={invite} />
    </>
  )
}
