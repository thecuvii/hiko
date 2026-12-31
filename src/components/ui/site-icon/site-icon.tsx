import { useCallback, useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { analyzeSiteIcon } from './analyze-site-icon'
import { background, content, effect } from '@/styles/tokens.stylex'
import { SiteIconFallback } from './site-icon-fallback'

// Site colors fill a soft tile; transparent single-ink marks use their original alpha as an ink relief.
// Each source owns its loading state, so a changed destination cannot retain the previous site.
// Accept an SVG/PNG asset URL or data URL. Cross-origin images remain visible when canvas analysis
// is unavailable; same-origin and data URLs enable color extraction and visible-bound normalization.
export function SiteIcon({
  src,
  size = 32,
  alt = '',
}: {
  src?: string
  size?: 16 | 20 | 24 | 32 | 48 | 64
  alt?: string
}) {
  return <SiteIconBody key={src ?? ''} src={src} size={size} alt={alt} />
}

function SiteIconBody({ src, size, alt }: { src?: string; size: number; alt: string }) {
  const [image, setImage] = useState<{
    status: 'loading' | 'loaded' | 'error'
    palette: ReturnType<typeof analyzeSiteIcon> | null
  }>({
    status: 'loading',
    palette: null,
  })
  const showImage = useCallback((element: HTMLImageElement | null) => {
    if (element?.complete) {
      setImage(
        element.naturalWidth > 0
          ? { status: 'loaded', palette: analyzeSiteIcon(element) }
          : { status: 'error', palette: null },
      )
    }
  }, [])
  const loaded = image.status === 'loaded'
  const maskSrc = image.palette?.maskSrc
  const masked = loaded && image.palette?.rendering === 'mask' && Boolean(maskSrc)
  const markSize = Math.round((size * 2) / 3)
  const mark = markAppearance(image.palette)
  const geometry = markGeometry(image.palette?.bounds ?? null, size, markSize)
  return (
    <span
      aria-hidden={!alt}
      role="img"
      aria-label={alt}
      {...stylex.props(styles.tile, styles.size(size), tileAppearance(image.palette))}
    >
      {src && (
        <img
          ref={showImage}
          src={src}
          alt=""
          width={markSize}
          height={markSize}
          draggable={false}
          decoding="async"
          onLoad={(event) => showImage(event.currentTarget)}
          onError={() => setImage({ status: 'error', palette: null })}
          {...stylex.props(styles.image, geometry, mark.image, (!loaded || masked) && styles.hidden)}
        />
      )}
      {masked && maskSrc && (
        <span {...stylex.props(styles.markContainer, geometry, mark.container)}>
          <span {...stylex.props(styles.mark, mark.fill, styles.mask(cssMaskUrl(maskSrc)))} />
        </span>
      )}
      {!loaded && (
        <SiteIconFallback state={image.status === 'error' ? 'broken' : 'missing'} size={markSize} />
      )}
    </span>
  )
}

function tileAppearance(palette: ReturnType<typeof analyzeSiteIcon> | null) {
  if (!palette) return styles.monochrome
  if (palette.color) return styles.tint(palette.color)
  if (palette.rendering !== 'image') return styles.monochrome
  if (palette.tone === 'dark') return styles.monochrome
  if (palette.tone === 'light') return styles.lightIcon
  return null
}

function markAppearance(palette: ReturnType<typeof analyzeSiteIcon> | null) {
  if (palette?.color) return { image: null, container: null, fill: null }
  return {
    image: palette?.rendering === 'monochrome-image' ? styles.neutralImage : null,
    container: styles.neutralRelief,
    fill: styles.neutralMark,
  }
}

function markGeometry(
  bounds: ReturnType<typeof analyzeSiteIcon>['bounds'],
  tileSize: number,
  markSize: number,
) {
  if (!bounds) return styles.markSize(markSize)
  const aspect = (bounds.width * bounds.aspect) / bounds.height
  const width = markSize * Math.sqrt(aspect)
  const height = markSize / Math.sqrt(aspect)
  const scale = Math.min(1, (tileSize * 0.82) / Math.max(width, height))
  const sourceWidth = (width * scale) / bounds.width
  const sourceHeight = (height * scale) / bounds.height
  // Huge transparent margins must not create an oversized filtered layer around a tiny alpha speck.
  const sourceScale = Math.min(1, (tileSize * 4) / Math.max(sourceWidth, sourceHeight))
  return styles.geometry(
    sourceWidth * sourceScale,
    sourceHeight * sourceScale,
    (0.5 - bounds.left - bounds.width / 2) * sourceWidth * sourceScale,
    (0.5 - bounds.top - bounds.height / 2) * sourceHeight * sourceScale,
  )
}

function cssMaskUrl(source: string): string {
  // Percent-encode CSS string delimiters without double-encoding the existing URL or data URI.
  return `url("${source.replace(/["\\\n\r\f]/g, (character) => encodeURIComponent(character))}")`
}

const styles = stylex.create({
  tile: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'minmax(0, 1fr)',
    placeItems: 'center',
    flexShrink: 0,
    overflow: 'hidden',
    borderRadius: '22%',
    backgroundColor: background.subtle,
  },
  size: (size: number) => ({ width: size, height: size }),
  tint: (color: string) => ({
    backgroundColor: color,
  }),
  monochrome: {
    backgroundColor: background.iconMonochrome,
    backgroundImage: `linear-gradient(to bottom, color-mix(in oklch, ${background.code} 16%, transparent), transparent)`,
    boxShadow: effect.iconNeutralTile,
  },
  lightIcon: {
    backgroundColor: background.iconDark,
    backgroundImage: `linear-gradient(to bottom, color-mix(in oklch, ${background.code} 10%, transparent), transparent)`,
    boxShadow: effect.iconDarkTile,
  },
  image: { gridArea: '1 / 1', objectFit: 'contain' },
  neutralImage: { opacity: 0.42, filter: effect.iconNeutralMark },
  markSize: (size: number) => ({ width: size, height: size }),
  geometry: (width: number, height: number, x: number, y: number) => ({
    width,
    height,
    transform: `translate(${x}px, ${y}px)`,
  }),
  markContainer: {
    gridArea: '1 / 1',
    filter: effect.iconMark,
  },
  mark: {
    display: 'block',
    width: '100%',
    height: '100%',
    backgroundImage: `linear-gradient(to bottom, ${background.code}, color-mix(in oklch, ${background.code} 52%, transparent))`,
    maskSize: 'contain',
    maskRepeat: 'no-repeat',
    maskPosition: 'center',
  },
  mask: (source: string) => ({ maskImage: source }),
  neutralMark: {
    backgroundImage: `linear-gradient(to bottom, ${content.iconInkTop}, ${content.iconInkBottom})`,
  },
  neutralRelief: { filter: effect.iconNeutralMark },
  hidden: { opacity: 0 },
})
