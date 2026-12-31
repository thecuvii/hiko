import { useDraftLink } from './use-draft-link'
import { useSummarizeCompare } from './use-summarize-compare'
import { useTranslateCommand } from './use-translate-command'

// The only way components ask the assistant for drafts, summaries and commands.
export const assistant = {
  useDraftLink,
  useSummarizeCompare,
  useCommand: useTranslateCommand,
}
