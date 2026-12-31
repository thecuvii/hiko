import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Development-only capture; production mail providers never write this table.
export const localMail = sqliteTable('local_mail', {
  id: text().primaryKey(),
  recipient: text().notNull(),
  subject: text().notNull(),
  body: text().notNull(),
  createdAt: integer('created_at').notNull(),
})
