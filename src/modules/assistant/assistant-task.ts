import type { Schema } from 'effect'

// One structured request to the model: what to do, the material to do it with, and the shape of the answer.
// The name labels logs; instructions and input never reach them.
export type AssistantTask<A, I> = {
  name: string
  instructions: string
  input: string
  schema: Schema.Codec<A, I>
}
