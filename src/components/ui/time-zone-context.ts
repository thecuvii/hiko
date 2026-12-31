import { createContext } from 'react'

const utc = () => 'UTC'
const subscribe = (_listener: () => void) => () => {}

export const timeZoneContext = createContext({ subscribe, getSnapshot: utc, getServerSnapshot: utc })
