import { useState } from 'react'
import { DevtoolsPanel } from '@/modules/devtools/blocks/devtools-panel'
import { useDevtoolsStatus } from './use-devtools-status'
import { useDevtoolsAction } from './use-devtools-action'

// Loaded only by the development root; the server decides whether tools are enabled here.
export function Devtools() {
  const status = useDevtoolsStatus()
  const action = useDevtoolsAction()
  const [open, setOpen] = useState(false)
  const [userId, setUserId] = useState('')
  if (status.isPending || status.data === null) return null

  const users = status.data?.users ?? []
  const selected = users.find((user) => user.id === userId) ?? users[0]

  return (
    <DevtoolsPanel
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next && !action.isPending) action.reset()
      }}
      loaded={Boolean(status.data)}
      setupComplete={status.data?.ready === true}
      users={users}
      selectedUserId={selected?.id ?? null}
      onUserChange={setUserId}
      counts={status.data?.counts ?? null}
      canLogin={Boolean(selected && status.data?.ready)}
      pendingAction={action.isPending ? action.variables.type : null}
      error={(action.error ?? status.error)?.message ?? null}
      canRetry={status.isError}
      checking={status.isFetching}
      onRetry={() => void status.refetch()}
      onSetup={() => action.mutate({ type: 'setup' })}
      onLogin={() => {
        if (selected) action.mutate({ type: 'login', userId: selected.id })
      }}
    />
  )
}
