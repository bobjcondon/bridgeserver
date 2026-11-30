import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Source of truth for the data model. After changing this file run
// `pnpm db:generate` and commit the generated SQL in drizzle/.
//
// Better Auth tables (users, sessions, accounts, verifications) arrive in Step 2.
// Club tables (members, tournaments, games, partnerships, ...) arrive in later steps.

// Placeholder so the migration pipeline can be exercised end to end in Step 0.
export const appMeta = pgTable("app_meta", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
