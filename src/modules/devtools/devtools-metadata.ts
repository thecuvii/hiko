type Metadata = Record<string, unknown> & { localDemo: true; localDemoReady: boolean }

export function devtoolsMetadata(value: string | null | undefined): Metadata | null {
  try {
    const metadata: unknown = JSON.parse(value ?? '{}')
    return metadata &&
      typeof metadata === 'object' &&
      !Array.isArray(metadata) &&
      'localDemo' in metadata &&
      metadata.localDemo === true
      ? {
          ...metadata,
          localDemo: true,
          localDemoReady: 'localDemoReady' in metadata && metadata.localDemoReady === true,
        }
      : null
  } catch {
    return null
  }
}
