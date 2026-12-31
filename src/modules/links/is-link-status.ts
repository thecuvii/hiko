import { linkStatuses } from './link-status.constants'
import type { LinkStatus } from './link-status.constants'

export const isLinkStatus = (value: unknown): value is LinkStatus =>
  linkStatuses.some((status) => status === value)
