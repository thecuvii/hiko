import type { fetchReceivedInvitations } from './fetch-received-invitations'

// An invitation sent to the signed-in person.
export type ReceivedInvitation = Awaited<ReturnType<typeof fetchReceivedInvitations>>[number]
