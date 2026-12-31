# Default organizations

Every user has one default organization owned by that user. Joining another organization, accepting an invitation, or changing the current workspace does not replace it.

The permanent relationship is `organization.defaultForUserId`, a unique, server-owned field managed through the Better Auth organization plugin. A session's `activeOrganizationId` is its current selection. When that selection is missing or no longer a membership, the workspace opens the user's default organization.

## Initialization

Better Auth's user creation hook creates the default organization and owner membership. Session creation ensures the same relationship for existing accounts and interrupted initialization, so no session exists without it and session reads never repeat the check. They reuse the organization identified by its user binding, rather than choosing an arbitrary membership. Invitation signups receive a default organization too; accepting the invitation selects the invited organization for that session.

The default organization uses a reserved, stable slug and a unique user binding. Concurrent requests converge on the same organization. If creation persisted the organization before its owner membership, initialization repairs that membership through Better Auth's server API.

After the owner membership is ready, initialization atomically writes the example data, sets `organization.initializedAt` to record completion, and writes an `organization.created` audit record. Concurrent requests converge on `organization.initializedAt`; an interrupted batch writes neither partial examples nor the completion timestamp, so the next sign-in retries it. Removing examples or pruning audit records after completion does not recreate them.

## Protection

A default organization can be renamed, but its slug and user binding stay fixed. It cannot be deleted, and its designated user cannot leave, be removed, or lose the owner role. Other invited members can leave normally. Better Auth hooks and the management API enforce these rules, including when the organization has additional owners. The user binding is a server-owned field that clients cannot set or update.

The Better Auth adapter also applies the ownership condition in each membership update or removal. The application therefore prevents concurrent requests from removing the last owner without database triggers.

Additional organizations retain the existing creation, membership, and deletion behavior. The schema migration adds the relationship and its unique constraint without rewriting existing organizations, and removes the old ownership and domain-path business triggers. Existing accounts receive their own default through the authentication lifecycle.
