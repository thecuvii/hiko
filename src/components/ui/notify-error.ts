import { errorMessage } from './error-message'
import { notify } from './notify'

export function notifyError(error: unknown) {
  notify(errorMessage(error), 'error')
}
