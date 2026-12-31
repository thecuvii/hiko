import { useQuery } from '@tanstack/react-query'
import { sessionQueryOptions, type Session } from './session.query'

const none: NonNullable<Session>['organizations'] = []
const organizationsOf = (session: Session) => session?.organizations ?? none

export function useOrganizations() {
  return useQuery({ ...sessionQueryOptions(), select: organizationsOf }).data ?? none
}
