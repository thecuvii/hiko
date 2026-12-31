import * as stylex from '@stylexjs/stylex'
import { Toast } from '@base-ui/react/toast'
import type { ToastObject } from '@base-ui/react/toast'
import type { ToastData } from './toast-manager'
import { useShortcutLabel } from './use-shortcut-label'
import { CloseIcon } from '@/components/icons/close-icon'
import { ErrorIcon } from '@/components/icons/error-icon'
import { content, effect, menu, primary, radius, space, state, text } from '@/styles/tokens.stylex'
import { focusRing } from '@/styles/focus-ring'

export function ToastItem({ toast }: { toast: ToastObject<ToastData> }) {
  const error = toast.type === 'error'
  const shortcut = useShortcutLabel('Z')
  return (
    <Toast.Root toast={toast} {...stylex.props(styles.toast)}>
      {error && <ErrorIcon xstyle={styles.icon} />}
      <Toast.Description {...stylex.props(styles.description)} />
      <Toast.Action
        aria-keyshortcuts="Meta+Z Control+Z"
        {...stylex.props(styles.action, focusRing.outside)}
      />
      {toast.data?.action && (
        <kbd aria-hidden="true" {...stylex.props(styles.shortcut)}>
          {shortcut}
        </kbd>
      )}
      <Toast.Close aria-label="Dismiss" {...stylex.props(styles.close, focusRing.outside)}>
        <CloseIcon />
      </Toast.Close>
    </Toast.Root>
  )
}

const styles = stylex.create({
  // The menu surface, so floating layers read as one family.
  toast: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: space.sm,
    width: '100%',
    boxSizing: 'border-box',
    paddingBlock: 10,
    paddingInlineStart: space.md,
    paddingInlineEnd: space.sm,
    color: content.primary,
    backgroundImage: `linear-gradient(in oklch, ${menu.top}, ${menu.bottom})`,
    backgroundColor: menu.bottom,
    borderRadius: radius.lg,
    boxShadow: effect.floating,
    opacity: { default: 1, ':is([data-starting-style], [data-ending-style])': 0 },
    transform: { default: 'none', ':is([data-starting-style], [data-ending-style])': 'translateY(8px)' },
    transitionProperty: 'opacity, transform',
    transitionDuration: '150ms',
  },
  icon: { flexShrink: 0, color: state.errorText },
  description: {
    flexGrow: 1,
    minWidth: 0,
    margin: 0,
    fontSize: text.md,
    lineHeight: 1.45,
    overflowWrap: 'anywhere',
  },
  // Rendered only when the toast carries an action, such as Undo.
  action: {
    flexShrink: 0,
    height: 20,
    paddingInline: 6,
    borderWidth: 0,
    borderRadius: radius.xs,
    fontFamily: 'inherit',
    fontSize: text.md,
    fontWeight: 500,
    cursor: 'pointer',
    color: primary.text,
    backgroundColor: { default: 'transparent', ':hover': menu.highlight },
  },
  // Sits on the Undo button's line.
  shortcut: {
    flexShrink: 0,
    lineHeight: '20px',
    fontFamily: 'inherit',
    fontSize: text.xs,
    color: content.tertiary,
  },
  close: {
    display: 'flex',
    flexShrink: 0,
    padding: 1,
    borderWidth: 0,
    borderRadius: radius.xs,
    cursor: 'pointer',
    color: content.secondary,
    backgroundColor: { default: 'transparent', ':hover': menu.highlight },
  },
})
