import type { StandardSchemaWithJSON } from '@modelcontextprotocol/server'
import type { Static, TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'

// The same TypeBox contract validates HTTP, CLI and MCP without another schema runtime.
export function mcpSchema<T extends TSchema>(schema: T): StandardSchemaWithJSON<Static<T>> {
  return {
    '~standard': {
      version: 1,
      vendor: 'hiko',
      validate: (value) =>
        Value.Check(schema, value) ? { value } : { issues: [{ message: 'The tool data is invalid.' }] },
      jsonSchema: { input: () => schema, output: () => schema },
    },
  }
}
