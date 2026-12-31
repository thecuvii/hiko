import { createContext } from 'react'

// The sheet of a LinkStackLifting whose peek is lifted, if any.
export const linkStackLiftContext = createContext<string | null>(null)
