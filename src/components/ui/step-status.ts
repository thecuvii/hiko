import { createContext } from 'react'

// Lets StepTitle and StepContent follow the status of the Step they sit in.
export const StepStatus = createContext<'done' | 'current' | 'pending'>('pending')
