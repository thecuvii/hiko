import { Cause, Effect } from 'effect'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { exampleWorkspace } from './example-workspace'
import { OrganizationRepository } from './organization.repository.server'

// Starts a new workspace with example data; a failure here never fails creating the workspace.
export const addExamples = (organizationId: string) =>
  Effect.flatMap(OrganizationRepository, (repo) =>
    repo.addExamples(exampleWorkspace(organizationId, Date.now())),
  ).pipe(Effect.catchCause((cause) => diagnoseFailure('organization.examples', Cause.squash(cause))))
