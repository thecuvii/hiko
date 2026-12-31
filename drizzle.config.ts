import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/modules/**/*.table.ts',
  out: './drizzle',
  dialect: 'sqlite',
  // Push only ever targets the local D1 instance; Miniflare derives this file name from the fixed local database_id.
  dbCredentials: {
    url: 'file:.wrangler/state/v3/d1/miniflare-D1DatabaseObject/9ba2b04bf514d9facfd57ed57d849e77241a7adc99d1c1545d06688b43d84248.sqlite',
  },
  // Keep Wrangler's migration ledger so `db:migrate` still works on the same database.
  tablesFilter: ['!d1_migrations'],
})
