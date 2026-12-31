import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { AiSparkIcon } from '@/components/icons/ai-spark-icon'
import { focusRing } from '@/styles/focus-ring'
import { background, border, content, radius, text } from '@/styles/tokens.stylex'

// One assistant suggestion that a click adds: the AI spark, then the suggested value. Nothing is added
// until it is clicked.
export function LinkSuggestion({ render, children, ...props }: useRender.ComponentProps<'button'>) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>(
      {
        type: 'button',
        children: (
          <>
            <AiSparkIcon />
            <span {...stylex.props(styles.value)}>{children}</span>
          </>
        ),
        ...stylex.props(styles.suggestion, focusRing.outside),
      },
      props,
    ),
  })
}

const styles = stylex.create({
  suggestion: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    maxWidth: '100%',
    height: 24,
    paddingInline: 8,
    boxSizing: 'border-box',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: border.default,
    borderRadius: radius.full,
    fontFamily: 'inherit',
    fontSize: text.sm,
    color: content.secondary,
    backgroundColor: { default: 'transparent', ':hover': background.controlHover },
    cursor: 'pointer',
  },
  value: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
