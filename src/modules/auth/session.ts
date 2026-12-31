import { useRenameUser } from './use-rename-user'
import { useSendCode } from './use-send-code'
import { useSessionUser } from './use-session-user'
import { useSignIn } from './use-sign-in'
import { useSignOut } from './use-sign-out'
import { useSignOutOthers } from './use-sign-out-others'

// The only way components read or change who is signed in.
export const session = {
  useUser: useSessionUser,
  useRename: useRenameUser,
  useSendCode,
  useSignIn,
  useSignOut,
  useSignOutOthers,
}
