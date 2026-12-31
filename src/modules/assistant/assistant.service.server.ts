import { Context } from 'effect'
import type { Effect } from 'effect'
import type { AppError } from '@/server/app-error'
import type { AssistantTask } from './assistant-task'

// Drafts, translations and one-line summaries; never numbers. Answers are validated against the task schema.
export class Assistant extends Context.Service<
  Assistant,
  { run: <A, I>(task: AssistantTask<A, I>) => Effect.Effect<A, AppError> }
>()('hiko/Assistant') {}
