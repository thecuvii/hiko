import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Only active uploads are served. Deleting an organization revokes its images; maintenance sweeps
// revoked and abandoned rows together with their objects.
export const linkImageObject = sqliteTable(
  'link_image_object',
  {
    key: text().primaryKey(),
    // Set while the presigned PUT may still recreate the staged object; cleared once it is swept.
    stagingKey: text('staging_key'),
    organizationId: text('organization_id').notNull(),
    state: text({ enum: ['pending', 'publishing', 'active', 'revoked'] })
      .notNull()
      .default('pending'),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [
    index('link_image_object_state_idx').on(table.state, table.createdAt),
    index('link_image_object_staging_idx').on(table.stagingKey, table.createdAt),
  ],
)
