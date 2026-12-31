interface SourceSpanNode {
  type: string
  parent?: SourceSpanNode | null
  key?: SourceSpanNode | null
  value?: unknown
  name?: string
  source?: SourceSpanNode | null
}

interface TemplateElementNode extends SourceSpanNode {
  type: 'TemplateElement'
  value?: {
    cooked?: string | null
    raw?: string
  }
}

interface RuleContext {
  filename?: string
  getFilename?: () => string
  report: (descriptor: { node: SourceSpanNode; message: string }) => void
}

const PRIMITIVES_SPECIFIER_RE = /(?:^|\/)primitives\.stylex(?:\.[cm]?[jt]sx?)?$/
const QUOTED_DATA_SVG_URI_RE = /url\(\s*(['"])data:image\/svg\+xml[\s\S]*?\1\s*\)/gi
const DATA_SVG_URI_RE = /data:image\/svg\+xml[^"'`\s)]*/gi
const HEX_COLOR_RE = /(?:^|[^&A-Za-z0-9_-])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/
const NON_OKLCH_COLOR_FN_RE = /\b(?:rgba?|hsla?|hwb|lab|lch)\s*\(/i
const NON_OKLCH_SPACE_RE = /\bin\s+(?:srgb(?:-linear)?|hsl|hwb|oklab|lab|lch|xyz(?:-d50|-d65)?)\b/i
const OKLAB_FN_RE = /\boklab\s*\(/i
const OKLCH_FN_RE = /\boklch\s*\(/i
const MASK_STOP_OKLCH_RE = /\boklch\(\s*[01]\s+0\s+0\s*\)/gi

const STATIC_SVG_FILES = new Set([
  'src/modules/links/blocks/sample-qr-code.ts',
  'src/modules/links/blocks/sample-social-image.ts',
])

const RUNTIME_PIXEL_FILES = new Set(['src/components/ui/site-icon/analyze-site-icon.ts'])

const RAW_OKLCH_ALLOWED_FILES = new Set([
  'src/styles/primitives.stylex.ts',
  'src/styles/tokens.stylex.ts',
  // Self-contained short-domain error and password pages intentionally ship without the app stylesheet.
  'src/modules/links/unavailable-link-page.ts',
  'src/modules/links/password-link-page.ts',
])

const COLOR_SCHEME_ALLOWED_FILES = new Set([
  'src/routes/__root.tsx',
  'src/modules/analytics/blocks/live-analytics-frame.tsx',
])

function getNormalizedSrcPath(context: RuleContext): string | null {
  const raw = context.filename ?? context.getFilename?.() ?? ''
  const normalized = raw.replaceAll('\\', '/')
  if (normalized.startsWith('src/')) return normalized
  const srcIndex = normalized.lastIndexOf('/src/')
  return srcIndex === -1 ? null : normalized.slice(srcIndex + 1)
}

function getPropertyKeyName(node: SourceSpanNode | null | undefined): string | null {
  if (!node) return null
  if (node.type === 'Identifier' && typeof node.name === 'string') return node.name
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value
  return null
}

function isMaskImageValue(node: SourceSpanNode): boolean {
  const valueNode = node.type === 'TemplateElement' ? node.parent : node
  const parent = valueNode?.parent
  if (!parent || parent.type !== 'Property' || parent.value !== valueNode) return false
  const key = getPropertyKeyName(parent.key)
  return key === 'maskImage' || key === 'WebkitMaskImage'
}

function isModuleSpecifierLiteral(node: SourceSpanNode): boolean {
  const parent = node.parent
  if (!parent) return false
  if (
    (parent.type === 'ImportDeclaration' ||
      parent.type === 'ExportNamedDeclaration' ||
      parent.type === 'ExportAllDeclaration' ||
      parent.type === 'ImportExpression') &&
    parent.source === node
  ) {
    return true
  }
  return false
}

function checkColorText(context: RuleContext, node: SourceSpanNode, rawText: string, srcPath: string) {
  const text = rawText.replace(QUOTED_DATA_SVG_URI_RE, '').replace(DATA_SVG_URI_RE, '')
  if (!text) return

  if (NON_OKLCH_SPACE_RE.test(text)) {
    context.report({
      node,
      message: "Use 'in oklch' instead of non-OKLCH interpolation color spaces.",
    })
    return
  }

  if (OKLAB_FN_RE.test(text)) {
    context.report({
      node,
      message: "Use 'oklch()' tokens from '@/styles/tokens.stylex' instead of 'oklab()'.",
    })
    return
  }

  if (srcPath === 'src/styles/primitives.stylex.ts' || STATIC_SVG_FILES.has(srcPath)) {
    return
  }

  if (HEX_COLOR_RE.test(text)) {
    context.report({
      node,
      message: "Use semantic tokens from '@/styles/tokens.stylex' instead of hardcoded hex color values.",
    })
    return
  }

  if (!RUNTIME_PIXEL_FILES.has(srcPath) && NON_OKLCH_COLOR_FN_RE.test(text)) {
    context.report({
      node,
      message:
        "Use semantic tokens from '@/styles/tokens.stylex' instead of rgb()/rgba()/hsl()/hsla()/hwb()/lab()/lch() colors.",
    })
    return
  }

  if (!RAW_OKLCH_ALLOWED_FILES.has(srcPath)) {
    const candidate = isMaskImageValue(node) ? text.replace(MASK_STOP_OKLCH_RE, '') : text
    if (OKLCH_FN_RE.test(candidate)) {
      context.report({
        node,
        message:
          "Define OKLCH colors in 'src/styles/primitives.stylex.ts' and expose semantic tokens from 'src/styles/tokens.stylex.ts' instead of inlining oklch() here.",
      })
    }
  }
}

export default {
  meta: {
    name: 'design-tokens',
  },
  rules: {
    'no-primitive-imports': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Disallow importing primitives.stylex outside tokens.stylex.',
        },
      },
      create(context: RuleContext) {
        const srcPath = getNormalizedSrcPath(context)
        if (
          !srcPath ||
          srcPath === 'src/styles/tokens.stylex.ts' ||
          srcPath === 'src/styles/primitives.stylex.ts'
        ) {
          return {}
        }
        const checkSpecifier = (node: SourceSpanNode, specifier: unknown) => {
          if (typeof specifier === 'string' && PRIMITIVES_SPECIFIER_RE.test(specifier)) {
            context.report({
              node,
              message:
                "Import semantic tokens from '@/styles/tokens.stylex' instead of primitives from 'primitives.stylex'.",
            })
          }
        }
        return {
          ImportDeclaration(node: SourceSpanNode) {
            checkSpecifier(node, node.source?.value)
          },
          ExportNamedDeclaration(node: SourceSpanNode) {
            checkSpecifier(node, node.source?.value)
          },
          ExportAllDeclaration(node: SourceSpanNode) {
            checkSpecifier(node, node.source?.value)
          },
          ImportExpression(node: SourceSpanNode) {
            if (node.source?.type === 'Literal') {
              checkSpecifier(node, node.source.value)
            }
          },
        }
      },
    },
    'semantic-color-tokens': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Enforce semantic tokens and OKLCH color principles across src/.',
        },
      },
      create(context: RuleContext) {
        const srcPath = getNormalizedSrcPath(context)
        if (!srcPath) return {}
        return {
          Literal(node: SourceSpanNode) {
            if (typeof node.value !== 'string' || isModuleSpecifierLiteral(node)) return
            checkColorText(context, node, node.value, srcPath)
          },
          TemplateElement(node: TemplateElementNode) {
            const text = node.value?.cooked ?? node.value?.raw ?? ''
            if (text) checkColorText(context, node, text, srcPath)
          },
        }
      },
    },
    'no-local-color-scheme': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Restrict colorScheme overrides to the document root and LiveAnalyticsFrame.',
        },
      },
      create(context: RuleContext) {
        const srcPath = getNormalizedSrcPath(context)
        if (!srcPath || COLOR_SCHEME_ALLOWED_FILES.has(srcPath)) return {}
        return {
          Property(node: SourceSpanNode) {
            if (getPropertyKeyName(node.key) === 'colorScheme') {
              context.report({
                node,
                message:
                  'Only the root document and LiveAnalyticsFrame may set colorScheme; apply themes.light/themes.dark instead.',
              })
            }
          },
        }
      },
    },
  },
}
