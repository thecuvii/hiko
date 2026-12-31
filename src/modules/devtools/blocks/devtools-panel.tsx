import * as stylex from '@stylexjs/stylex'
import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { PopoverDescription } from '@/components/ui/popover-description'
import { PopoverTitle } from '@/components/ui/popover-title'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import type { DevtoolsAction, DevtoolsStatus } from '@/modules/devtools/devtools.types'
import { border, content, space, state, text } from '@/styles/tokens.stylex'

export function DevtoolsPanel({
  open,
  onOpenChange,
  loaded,
  setupComplete,
  users,
  selectedUserId,
  onUserChange,
  counts,
  canLogin,
  pendingAction,
  error,
  canRetry,
  checking,
  onRetry,
  onSetup,
  onLogin,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  loaded: boolean
  setupComplete: boolean
  users: DevtoolsStatus['users']
  selectedUserId: string | null
  onUserChange: (userId: string) => void
  counts: DevtoolsStatus['counts'] | null
  canLogin: boolean
  pendingAction: DevtoolsAction['type'] | null
  error: string | null
  canRetry: boolean
  checking: boolean
  onRetry: () => void
  onSetup: () => void
  onLogin: () => void
}) {
  const userLabel = useId()
  const options = users.map((user) => ({ value: user.id, label: `${user.name} · ${user.role}` }))

  return (
    <div {...stylex.props(styles.anchor)}>
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger render={<Button size="sm" />}>Devtools</PopoverTrigger>
        <PopoverContent align="end" xstyle={styles.panel}>
          <div {...stylex.props(styles.heading)}>
            <PopoverTitle>Devtools</PopoverTitle>
            <PopoverDescription>Create data and sign in as owner</PopoverDescription>
          </div>
          {loaded && (
            <>
              <Button
                variant="primary"
                disabled={pendingAction !== null}
                xstyle={styles.action}
                onClick={onSetup}
              >
                {pendingAction === 'setup' ? 'Setting up…' : 'Set up demo'}
              </Button>
              {!setupComplete && (
                <p {...stylex.props(styles.setupHint)}>Set up the demo before switching users.</p>
              )}
              <div {...stylex.props(styles.persona)}>
                <span id={userLabel} {...stylex.props(styles.label)}>
                  Demo user
                </span>
                <Select
                  items={options}
                  value={selectedUserId}
                  disabled={pendingAction !== null}
                  onValueChange={(next) => {
                    if (next) onUserChange(next)
                  }}
                >
                  <SelectTrigger aria-labelledby={userLabel}>
                    <SelectValue placeholder="Choose a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id} description={user.email}>
                        {user.name} · {user.role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  disabled={pendingAction !== null || !canLogin}
                  xstyle={styles.action}
                  onClick={onLogin}
                >
                  {pendingAction === 'login' ? 'Signing in…' : 'Sign in as user'}
                </Button>
              </div>
              <dl aria-label="Demo data coverage" {...stylex.props(styles.counts)}>
                {Object.entries(counts ?? {}).map(([key, count]) => (
                  <div key={key} {...stylex.props(styles.count)}>
                    <dt {...stylex.props(styles.countLabel)}>{countLabel(key)}</dt>
                    <dd {...stylex.props(styles.countValue)}>{count.toLocaleString('en-US')}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {error && (
            <p role="alert" {...stylex.props(styles.error)}>
              {error}
            </p>
          )}
          {canRetry && (
            <Button size="sm" disabled={checking} onClick={onRetry}>
              {checking ? 'Checking…' : 'Try again'}
            </Button>
          )}
          {pendingAction !== null && (
            <span role="status" {...stylex.props(styles.pending)}>
              Opening demo workspace…
            </span>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}

function countLabel(key: string) {
  const labels: Record<string, string> = {
    keys: 'API keys',
    checks: 'Domain checks',
    shares: 'Reports',
    templates: 'UTM templates',
    inviteLinks: 'Invite links',
  }
  return labels[key] ?? key.replace(/([A-Z])/g, ' $1').replace(/^./, (character) => character.toUpperCase())
}

const styles = stylex.create({
  anchor: {
    position: 'fixed',
    insetInlineEnd: 'max(12px, env(safe-area-inset-right))',
    bottom: 'max(12px, env(safe-area-inset-bottom))',
    zIndex: 20,
  },
  panel: {
    display: 'flex',
    flexDirection: 'column',
    width: 288,
    maxWidth: 'calc(100vw - 24px)',
    maxHeight: 'min(520px, var(--available-height))',
    padding: space.md,
    gap: space.md,
    fontSize: text.sm,
  },
  heading: { display: 'flex', flexDirection: 'column', gap: 2 },
  action: { width: '100%' },
  setupHint: { margin: 0, color: content.secondary },
  persona: { display: 'flex', flexDirection: 'column', gap: space.sm },
  label: { fontWeight: 500, color: content.primary },
  counts: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: space.sm,
    margin: 0,
    paddingBlockStart: space.md,
    borderBlockStartWidth: 1,
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: border.subtle,
  },
  count: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.sm,
    minWidth: 0,
  },
  countLabel: { color: content.secondary, overflowWrap: 'anywhere' },
  countValue: { margin: 0, fontVariantNumeric: 'tabular-nums' },
  error: { margin: 0, color: state.errorText, overflowWrap: 'anywhere' },
  pending: { color: content.secondary },
})
