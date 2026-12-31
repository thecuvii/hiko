import { linkSorts } from './link-status.constants'
import type { LinkSort } from './link-status.constants'

export const isLinkSort = (value: unknown): value is LinkSort => linkSorts.some((sort) => sort === value)
