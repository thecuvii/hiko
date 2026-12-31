import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { SegmentedControl } from '@/components/ui/segmented-control'
import deepseekSvg from '@/assets/site-icons/deepseek.svg?raw'
import linearIcon from '@/assets/site-icons/linear.svg?url'
import zolplayIcon from '@/assets/site-icons/zolplay.png?url'
import { content, space, text } from '@/styles/tokens.stylex'
import { SiteIcon } from './site-icon'

// Original Simple Icons SVGs: https://cdn.simpleicons.org/linear and https://cdn.simpleicons.org/deepseek.
// Official Zolplay favicon declared by https://zolplay.com:
// https://zolplay.com/icon1.png?icon1.2r-fwjieqqom0.png.
// Bundled assets retain their original bytes. DeepSeek exercises SVG data URLs; the others use image URLs.
const sources = {
  linear: { label: 'Linear', src: linearIcon, hostname: 'linear.app' },
  zolplay: { label: 'Zolplay', src: zolplayIcon, hostname: 'zolplay.com' },
  deepseek: {
    label: 'DeepSeek',
    src: `data:image/svg+xml,${encodeURIComponent(deepseekSvg)}`,
    hostname: 'deepseek.com',
  },
  missing: { label: 'Missing icon', src: undefined, hostname: 'Fallback state · no favicon' },
  broken: {
    label: 'Broken icon',
    src: 'data:image/png;base64,broken',
    hostname: 'Fallback state · failed to load',
  },
}
const brands = [sources.linear, sources.zolplay, sources.deepseek]
const states = [
  { value: 'linear', label: 'Linear' },
  { value: 'zolplay', label: 'Zolplay' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'missing', label: 'Missing' },
  { value: 'broken', label: 'Broken' },
] as const
const sizes = { '16': 16, '20': 20, '24': 24, '32': 32, '48': 48, '64': 64 } as const
const sizeOptions = [
  { value: '16', label: '16px' },
  { value: '20', label: '20px' },
  { value: '24', label: '24px' },
  { value: '32', label: '32px' },
  { value: '48', label: '48px' },
  { value: '64', label: '64px' },
] as const

export default function SiteIconPreview() {
  const [state, setState] = useState<(typeof states)[number]['value']>('linear')
  const [size, setSize] = useState<keyof typeof sizes>('32')
  const source = sources[state]
  return (
    <div {...stylex.props(styles.preview)}>
      <div {...stylex.props(styles.usage)}>
        <code>{'<SiteIcon src="/favicon.svg" />'}</code>
        <p {...stylex.props(styles.caption)}>
          SVG or PNG URL, optional size (16, 20, 24, 32, 48, 64) and alt text.
        </p>
      </div>
      <section aria-label="Default size examples" {...stylex.props(styles.examples)}>
        <div {...stylex.props(styles.samples)}>
          {brands.map((brand) => (
            <div key={brand.label} {...stylex.props(styles.sample)}>
              <SiteIcon src={brand.src} />
              <div {...stylex.props(styles.labels)}>
                <span {...stylex.props(styles.name)}>{brand.label}</span>
                <span {...stylex.props(styles.caption)}>{brand.hostname}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section aria-label="Icon source states" {...stylex.props(styles.switcher)}>
        <p {...stylex.props(styles.caption)}>Source changes and fallback states</p>
        <SegmentedControl
          aria-label="Site icon source"
          options={states}
          value={state}
          onValueChange={setState}
          xstyle={styles.sourceOptions}
        />
        <SegmentedControl
          aria-label="Site icon size"
          options={sizeOptions}
          value={size}
          onValueChange={setSize}
          xstyle={styles.sourceOptions}
        />
        <div {...stylex.props(styles.sample)}>
          <SiteIcon src={source.src} size={sizes[size]} />
          <div {...stylex.props(styles.labels)}>
            <span {...stylex.props(styles.name)}>{source.label}</span>
            <span {...stylex.props(styles.caption)}>{source.hostname}</span>
          </div>
        </div>
      </section>
      <p {...stylex.props(styles.attribution)}>
        Icon sources:{' '}
        <a href="https://simpleicons.org" target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
          Simple Icons
        </a>{' '}
        and{' '}
        <a href="https://zolplay.com" target="_blank" rel="noreferrer" {...stylex.props(styles.link)}>
          Zolplay
        </a>
      </p>
    </div>
  )
}

const styles = stylex.create({
  preview: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xl,
    width: '100%',
    maxWidth: 640,
    marginInline: 'auto',
    padding: space.lg,
    boxSizing: 'border-box',
  },
  usage: { display: 'flex', flexDirection: 'column', gap: space.sm, fontSize: text.sm },
  examples: { display: 'flex', flexDirection: 'column', gap: space.lg },
  samples: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: space.lg },
  sample: { display: 'flex', alignItems: 'center', gap: space.md, minWidth: 0 },
  labels: { display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 },
  name: { fontSize: text.md, fontWeight: 500, color: content.primary },
  caption: { margin: 0, fontSize: text.sm, color: content.secondary },
  switcher: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: space.md },
  sourceOptions: { maxWidth: '100%', flexWrap: 'wrap' },
  attribution: { margin: 0, fontSize: text.sm, color: content.secondary },
  link: { color: 'inherit', textDecorationLine: 'underline', textUnderlineOffset: 3 },
})
